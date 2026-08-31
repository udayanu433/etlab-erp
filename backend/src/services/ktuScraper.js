/**
 * KTU Announcements Scraper
 * Uses Puppeteer to render the JavaScript-heavy ktu.edu.in site and
 * intercept API responses for real-time announcements, circulars,
 * results, and events. Falls back to Cheerio-based HTML parsing and
 * local catalogue when Puppeteer or the site is unavailable.
 */
import { EventEmitter } from 'events';

const KTU_BASE_URL = 'https://ktu.edu.in';
const KTU_HOME_URL = `${KTU_BASE_URL}/`;
const KTU_ANNOUNCEMENTS_URL = `${KTU_BASE_URL}/menu/announcements`;

// Lazy-loaded puppeteer-core (avoids import errors when Chrome is missing)
let puppeteerCore = null;
async function getPuppeteer() {
  if (!puppeteerCore) {
    puppeteerCore = await import('puppeteer-core');
  }
  return puppeteerCore.default;
}

class KTUScraper extends EventEmitter {
  constructor() {
    super();
    this.cache = new Map();
    this.CACHE_TTL = 15 * 60 * 1000; // 15 minutes
    this.lastFetch = null;
    this.isScraping = false;
    this._browser = null;
  }

  // ─── Browser Management ───

  /**
   * Get or launch a shared Puppeteer browser instance.
   */
  async _getBrowser() {
    if (this._browser && this._browser.connected) {
      return this._browser;
    }

    const puppeteer = await getPuppeteer();

    // Detect Chrome / Chromium path
    const chromePath =
      process.env.CHROME_PATH ||
      'C:/Program Files/Google/Chrome/Application/chrome.exe';

    this._browser = await puppeteer.launch({
      headless: 'new',
      executablePath: chromePath,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--window-size=1280,720',
      ],
    });

    return this._browser;
  }

  /**
   * Close the browser instance gracefully.
   */
  async closeBrowser() {
    if (this._browser) {
      try { await this._browser.close(); } catch { /* ignore */ }
      this._browser = null;
    }
  }

  // ─── Core Scraping via Puppeteer ───

  /**
   * Navigate to a KTU page with Puppeteer, wait for network to settle,
   * and intercept XHR / fetch responses that match known API patterns.
   *
   * @param {string} url  Page to load
   * @param {string[]} apiPatterns  Substrings to match in response URLs
   * @param {number} timeoutMs  Max wait after page load
   * @returns {{ pageHtml: string, apiData: Object[] }}
   */
  async _scrapeWithPuppeteer(url, apiPatterns = [], timeoutMs = 45000) {
    const browser = await this._getBrowser();
    const page = await browser.newPage();

    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
    );
    await page.setViewport({ width: 1280, height: 720 });

    const capturedData = [];

    // Intercept network responses
    page.on('response', async (response) => {
      const reqUrl = response.url();
      const matches = apiPatterns.some((p) => reqUrl.includes(p));
      if (!matches) return;

      try {
        const contentType = response.headers()['content-type'] || '';
        if (contentType.includes('json') || contentType.includes('text')) {
          const text = await response.text();
          try {
            const json = JSON.parse(text);
            capturedData.push({ url: reqUrl, data: json });
          } catch {
            // Not JSON — skip
          }
        }
      } catch {
        // Response body may have been consumed
      }
    });

    try {
      await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: timeoutMs,
      });

      // Wait for JS to render and API calls to complete
      await new Promise((r) => setTimeout(r, 10000));

      const pageHtml = await page.content();
      return { pageHtml, apiData: capturedData };
    } finally {
      await page.close();
    }
  }

  // ─── Public Scraping Methods ───

  /**
   * Scrape announcements from KTU.
   * Strategy:
   *   1. Puppeteer: load home page, intercept API JSON responses
   *   2. Puppeteer: load announcements page, parse rendered DOM
   *   3. Fallback: local catalogue
   */
  async scrapeAnnouncements(page = 1) {
    const cacheKey = `announcements_page_${page}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.time < this.CACHE_TTL) {
      return cached.data;
    }

    // ── Strategy 1: Puppeteer + API interception ──
    try {
      const { apiData } = await this._scrapeWithPuppeteer(KTU_HOME_URL, [
        'service/anon/data',
        'announcemnt',
        'announcement',
        'getNews',
      ]);

      // Look for announcements in intercepted API responses
      for (const { data } of apiData) {
        const announcements = this._extractAnnouncementsFromAPI(data);
        if (announcements.length > 0) {
          const result = this._buildResult(announcements, page);
          this.cache.set(cacheKey, { data: result, time: Date.now() });
          this.lastFetch = new Date();
          this.emit('scrape-complete', { count: announcements.length, timestamp: new Date().toISOString() });
          return result;
        }
      }
    } catch (err) {
      console.error('KTU Puppeteer home scrape failed:', err.message);
    }

    // ── Strategy 2: Puppeteer + DOM parsing on announcements page ──
    try {
      const { pageHtml } = await this._scrapeWithPuppeteer(KTU_ANNOUNCEMENTS_URL, [
        'announcemnt',
        'getNews',
      ]);

      const announcements = await this._extractAnnouncementsFromHTML(pageHtml);
      if (announcements.length > 0) {
        const result = this._buildResult(announcements, page);
        this.cache.set(cacheKey, { data: result, time: Date.now() });
        this.lastFetch = new Date();
        return result;
      }
    } catch (err) {
      console.error('KTU Puppeteer announcements page scrape failed:', err.message);
    }

    // ── Strategy 3: Fallback ──
    return this.getFallbackData(page);
  }

  async scrapeAllAnnouncements(maxPages = 5) {
    if (this.isScraping) {
      return { status: 'already_scraping', message: 'Scrape in progress' };
    }

    this.isScraping = true;
    const allAnnouncements = [];

    try {
      // Single Puppeteer scrape captures all visible announcements
      const first = await this.scrapeAnnouncements(1);
      allAnnouncements.push(...(first.announcements || []));

      const unique = this.deduplicate(allAnnouncements);
      this.emit('scrape-complete', {
        count: unique.length,
        timestamp: new Date().toISOString(),
      });

      return {
        announcements: unique,
        totalItems: unique.length,
        pagesScraped: 1,
        fetchedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Full scrape failed:', error.message);
      return this.getFallbackData(1);
    } finally {
      this.isScraping = false;
    }
  }

  async scrapeCirculars() {
    const cacheKey = 'circulars';
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.time < this.CACHE_TTL) {
      return cached.data;
    }

    try {
      const { apiData } = await this._scrapeWithPuppeteer(KTU_HOME_URL, [
        'service/anon/data',
        'notif',
        'circular',
        'getNews',
      ]);

      const circulars = [];
      for (const { data } of apiData) {
        const items = this._extractAnnouncementsFromAPI(data);
        for (const item of items) {
          if (item.type === 'circular' || item.category === 'circular') {
            circulars.push(item);
          }
        }
      }

      // If no explicitly categorised circulars, use all announcements
      const result = {
        circulars: circulars.length > 0 ? circulars : (await this.scrapeAnnouncements(1)).announcements || [],
        fetchedAt: new Date().toISOString(),
      };

      this.cache.set(cacheKey, { data: result, time: Date.now() });
      return result;
    } catch (error) {
      console.error('Circulars scraping failed:', error.message);
      return { circulars: this.getFallbackCirculars(), fetchedAt: new Date().toISOString() };
    }
  }

  async scrapeResults() {
    const cacheKey = 'results';
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.time < this.CACHE_TTL) {
      return cached.data;
    }

    try {
      const { apiData } = await this._scrapeWithPuppeteer(KTU_HOME_URL, [
        'service/anon/data',
        'result',
        'exam',
      ]);

      const results = [];
      for (const { data } of apiData) {
        const items = this._extractAnnouncementsFromAPI(data);
        for (const item of items) {
          if (
            item.type === 'exam' ||
            item.title?.toLowerCase().includes('result')
          ) {
            results.push(item);
          }
        }
      }

      return {
        results: results.slice(0, 30),
        fetchedAt: new Date().toISOString(),
      };
    } catch (error) {
      return { results: [], fetchedAt: new Date().toISOString() };
    }
  }

  async scrapeEvents() {
    try {
      const { apiData } = await this._scrapeWithPuppeteer(KTU_HOME_URL, [
        'service/anon/data',
        'event',
        'calendar',
      ]);

      const events = [];
      for (const { data } of apiData) {
        const items = this._extractAnnouncementsFromAPI(data);
        for (const item of items) {
          if (item.type === 'event' || item.type === 'academic') {
            events.push(item);
          }
        }
      }

      return { events: this.deduplicate(events), fetchedAt: new Date().toISOString() };
    } catch (error) {
      return { events: [], fetchedAt: new Date().toISOString() };
    }
  }

  getCurriculumCatalogue() {
    return {
      curricula: [
        {
          id: 'btech-2019-cse', scheme: 'B.Tech 2019 Scheme', branch: 'Computer Science and Engineering',
          description: 'Archive/demo curriculum entry for students admitted under the 2019 scheme.',
          source: 'Local catalogue', officialUrl: 'https://ktu.edu.in/academics/scheme', status: 'archive'
        },
        {
          id: 'btech-2024-group-a', scheme: 'B.Tech 2024 Curriculum', branch: 'Group A',
          description: 'Official KTU curriculum directory entry for Group A.',
          source: 'KTU official curriculum directory', officialUrl: 'https://ktu.edu.in/academics/branchcurriculum/hardcoded-btech', status: 'official-directory'
        },
        {
          id: 'btech-2024-group-b', scheme: 'B.Tech 2024 Curriculum', branch: 'Group B / C / D',
          description: 'Official KTU curriculum directory entry. Select the relevant group on the KTU page.',
          source: 'KTU official curriculum directory', officialUrl: 'https://ktu.edu.in/academics/branchcurriculum/hardcoded-btech', status: 'official-directory'
        }
      ],
      fetchedAt: new Date().toISOString(),
      isFallback: true
    };
  }

  // ─── Extraction Helpers ───

  /**
   * Extract announcement objects from a KTU API JSON response.
   * Handles the various shapes the API returns.
   */
  _extractAnnouncementsFromAPI(data) {
    const items = [];

    // Shape 1: { announcements: { content: [...] } }
    const content =
      data?.announcements?.content ||
      data?.content ||
      data?.data?.content ||
      data?.notifications ||
      data?.data?.notifications ||
      [];

    if (!Array.isArray(content)) return items;

    for (const raw of content) {
      const title = raw.subject || raw.title || raw.name || '';
      const description = raw.description || raw.body || raw.message || raw.text || '';
      const dateStr = raw.announcementDate || raw.date || raw.createdDate || '';

      if (!title || title.length < 3) continue;

      const link = raw.links?.[0]?.url || raw.url || raw.pdfUrl || null;

      items.push({
        id: `ktu-${Date.now()}-${items.length}`,
        title: title.trim(),
        description: (description || title).trim(),
        link: link
          ? link.startsWith('http')
            ? link
            : `${KTU_BASE_URL}/${link}`
          : null,
        date: this.parseDate(dateStr) || new Date().toISOString(),
        category: raw.category || raw.type || this.categorizeItem(title),
        type: raw.type || this.categorizeItem(title),
        source: 'KTU',
        important: this.isImportant(title),
      });
    }

    return items;
  }

  /**
   * Extract announcements from rendered HTML via Cheerio.
   */
  async _extractAnnouncementsFromHTML(html) {
    // Dynamic import to avoid hard dependency at load time
    let cheerioMod;
    try {
      cheerioMod = await import('cheerio');
    } catch {
      return [];
    }
    const cheerio = cheerioMod.default || cheerioMod;

    const $ = cheerio.load(html);
    const items = [];

    // Try multiple selector patterns
    const selectors = [
      '.announcement-item',
      '.notification-item',
      '.list-item',
      '.views-row',
      'article',
      '.item',
      '.card',
    ];

    for (const selector of selectors) {
      $(selector).each((i, elem) => {
        const $elem = $(elem);
        const title = $elem.find('h2, h3, h4, .title, a').first().text().trim();
        const link = $elem.find('a').first().attr('href');
        const date = $elem.find('.date, .field-content, time, span').first().text().trim();
        const description = $elem.find('p, .description, .body').first().text().trim();

        if (title && title.length > 3) {
          items.push({
            id: `ktu-html-${Date.now()}-${i}`,
            title,
            description: description || title,
            link: link
              ? link.startsWith('http')
                ? link
                : `${KTU_BASE_URL}${link}`
              : null,
            date: this.parseDate(date) || new Date().toISOString(),
            category: this.categorizeItem(title),
            type: this.categorizeItem(title),
            source: 'KTU',
            important: this.isImportant(title),
          });
        }
      });

      if (items.length > 0) break;
    }

    // Fallback: any link mentioning notifications / announcements
    if (items.length === 0) {
      $('a').each((i, elem) => {
        const $a = $(elem);
        const href = $a.attr('href') || '';
        const title = $a.text().trim();

        if (
          title.length > 10 &&
          (href.includes('notif') ||
            href.includes('announcement') ||
            href.includes('circular') ||
            href.includes('.pdf'))
        ) {
          items.push({
            id: `ktu-html-fb-${Date.now()}-${i}`,
            title,
            description: title,
            link: href.startsWith('http') ? href : `${KTU_BASE_URL}/${href}`,
            date: new Date().toISOString(),
            category: this.categorizeItem(title),
            type: this.categorizeItem(title),
            source: 'KTU',
            important: this.isImportant(title),
          });
        }
      });
    }

    return items;
  }

  // ─── Helpers ───

  _buildResult(announcements, page) {
    return {
      announcements,
      page,
      totalPages: 1,
      totalItems: announcements.length,
      fetchedAt: new Date().toISOString(),
    };
  }

  categorizeItem(title) {
    const lower = (title || '').toLowerCase();
    if (lower.includes('exam') || lower.includes('result') || lower.includes('grade')) return 'exam';
    if (lower.includes('admission') || lower.includes('registration') || lower.includes('enroll')) return 'admission';
    if (lower.includes('circular') || lower.includes('notification')) return 'circular';
    if (lower.includes('holiday') || lower.includes('vacation')) return 'holiday';
    if (lower.includes('placement') || lower.includes('campus')) return 'placement';
    if (lower.includes('academic') || lower.includes('semester') || lower.includes('syllabus')) return 'academic';
    if (lower.includes('fee') || lower.includes('payment')) return 'fee';
    return 'announcement';
  }

  isImportant(title) {
    const keywords = [
      'urgent', 'important', 'mandatory', 'deadline', 'last date',
      'results published', 'exam schedule', 'supplementary',
    ];
    return keywords.some((kw) => (title || '').toLowerCase().includes(kw));
  }

  parseDate(dateStr) {
    if (!dateStr) return null;
    const cleaned = String(dateStr).replace(/[^\d\-\/\.\s\w:]/g, '').trim();
    const d = new Date(cleaned);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }

  deduplicate(items) {
    const seen = new Set();
    return items.filter((item) => {
      const key = (item.title || '').substring(0, 60);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  // ─── Fallback Data ───

  getFallbackData(page) {
    const now = new Date();
    const mockAnnouncements = [
      { id: 'ktu-fb-1', title: 'B.Tech S7 (R,S) Exam Results Published', description: 'Results of B.Tech Seventh Semester examinations have been published.', date: new Date(now - 86400000).toISOString(), type: 'exam', category: 'result', source: 'KTU', important: true, link: 'https://ktu.edu.in/exam/result' },
      { id: 'ktu-fb-2', title: 'Academic Calendar 2025-26 Odd Semester', description: 'The academic calendar for the odd semester has been published.', date: new Date(now - 172800000).toISOString(), type: 'academic', category: 'academic', source: 'KTU', important: true, link: 'https://ktu.edu.in/academics' },
      { id: 'ktu-fb-3', title: 'Examination Fee Payment Deadline Extended', description: 'Deadline extended. Late fee applicable after the deadline.', date: new Date(now - 259200000).toISOString(), type: 'fee', category: 'fee', source: 'KTU', important: true, link: 'https://ktu.edu.in/exams' },
      { id: 'ktu-fb-4', title: 'Circular: Anti-Ragging Committee Formation', description: 'All affiliated colleges must constitute Anti-Ragging Committees.', date: new Date(now - 345600000).toISOString(), type: 'circular', category: 'circular', source: 'KTU', important: false, link: 'https://ktu.edu.in/notifications' },
      { id: 'ktu-fb-5', title: 'Workshop on Outcome-Based Education (OBE)', description: 'A three-day workshop on OBE will be conducted.', date: new Date(now - 432000000).toISOString(), type: 'academic', category: 'event', source: 'KTU', important: false, link: 'https://ktu.edu.in/events' },
    ];

    return {
      announcements: mockAnnouncements,
      page,
      totalPages: 1,
      totalItems: mockAnnouncements.length,
      fetchedAt: new Date().toISOString(),
      isFallback: true,
    };
  }

  getFallbackCirculars() {
    return [
      { id: 'ktu-circ-fb-1', title: 'Anti-Ragging Compliance Report Submission', link: '#', date: new Date().toISOString(), type: 'circular', source: 'KTU', important: true },
      { id: 'ktu-circ-fb-2', title: 'Internal Assessment Marks Upload Guidelines', link: '#', date: new Date().toISOString(), type: 'circular', source: 'KTU', important: true },
      { id: 'ktu-circ-fb-3', title: 'Examination Fee Payment Schedule', link: '#', date: new Date().toISOString(), type: 'circular', source: 'KTU', important: false },
    ];
  }
}

// Singleton instance
const ktuScraper = new KTUScraper();

export default ktuScraper;
