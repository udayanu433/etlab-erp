/**
 * KTU Announcements Scraper
 * Scrapes announcements, circulars, and notifications from ktu.edu.in
 * Supports pagination and categorization
 */
import fetch from 'node-fetch';
import * as cheerio from 'cheerio';
import { EventEmitter } from 'events';

const KTU_BASE_URL = 'https://ktu.edu.in';
const KTU_ANNOUNCEMENTS_URL = `${KTU_BASE_URL}/ezone.php`;
const KTU_CIRCULARS_URL = `${KTU_BASE_URL}/notifications.php`;
const KTU_RESULTS_URL = `${KTU_BASE_URL}/results.php`;
const KTU_EVENTS_URL = `${KTU_BASE_URL}/events.php`;

class KTUScraper extends EventEmitter {
  constructor() {
    super();
    this.cache = new Map();
    this.CACHE_TTL = 15 * 60 * 1000; // 15 minutes
    this.lastFetch = null;
    this.isScraping = false;
  }

  /**
   * Fetch with retry logic and user-agent rotation
   */
  async fetchWithRetry(url, retries = 3) {
    const userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    ];

    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch(url, {
          headers: {
            'User-Agent': userAgents[i % userAgents.length],
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Connection': 'keep-alive',
          },
          timeout: 15000,
          redirect: 'follow',
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.text();
      } catch (error) {
        console.error(`KTU fetch attempt ${i + 1} failed for ${url}:`, error.message);
        if (i === retries - 1) throw error;
        await new Promise(r => setTimeout(r, 2000 * (i + 1)));
      }
    }
  }

  /**
   * Scrape announcements from the KTU e-zone page
   */
  async scrapeAnnouncements(page = 1) {
    const cacheKey = `announcements_page_${page}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.time < this.CACHE_TTL) {
      return cached.data;
    }

    try {
      const url = page > 1
        ? `${KTU_ANNOUNCEMENTS_URL}?start=${(page - 1) * 15}`
        : KTU_ANNOUNCEMENTS_URL;

      const html = await this.fetchWithRetry(url);
      const $ = cheerio.load(html);

      const announcements = [];

      // Parse announcement items - KTU uses various selectors
      // Try multiple selector patterns for robustness
      const selectors = [
        '.announcement-item',
        '.notification-item',
        '.list-item',
        '.ezone-item',
        '.views-row',
        'article',
        '.item',
      ];

      for (const selector of selectors) {
        $(selector).each((i, elem) => {
          const $elem = $(elem);
          const title = $elem.find('h2, h3, h4, .title, .field-content a, a').first().text().trim();
          const link = $elem.find('a').first().attr('href');
          const date = $elem.find('.date, .field-content, .created, time, span').first().text().trim();
          const description = $elem.find('p, .description, .body, .field-body').first().text().trim();
          const category = $elem.find('.category, .type, .tag').first().text().trim();

          if (title && title.length > 3) {
            announcements.push({
              id: `ktu-ann-${Date.now()}-${i}`,
              title,
              description: description || title,
              link: link ? (link.startsWith('http') ? link : `${KTU_BASE_URL}${link}`) : null,
              date: this.parseDate(date) || new Date().toISOString(),
              category: category || 'announcement',
              type: this.categorizeItem(title),
              source: 'KTU',
              important: this.isImportant(title),
            });
          }
        });

        if (announcements.length > 0) break;
      }

      // Fallback: parse any list with links
      if (announcements.length === 0) {
        $('a[href*="notification"], a[href*="announcement"], a[href*="circular"], a[href*="ezone"]').each((i, elem) => {
          const $a = $(elem);
          const title = $a.text().trim();
          const link = $a.attr('href');
          const parent = $a.parent();
          const date = parent.find('span, .date, time').text().trim();

          if (title && title.length > 5) {
            announcements.push({
              id: `ktu-ann-${Date.now()}-${i}`,
              title,
              description: title,
              link: link ? (link.startsWith('http') ? link : `${KTU_BASE_URL}/${link}`) : null,
              date: this.parseDate(date) || new Date().toISOString(),
              category: 'announcement',
              type: this.categorizeItem(title),
              source: 'KTU',
              important: this.isImportant(title),
            });
          }
        });
      }

      // Check for pagination
      // The current KTU website is a JavaScript application. If its HTML does
      // not expose announcement cards, do not return a misleading empty list.
      // Serve the labelled local catalogue until a supported KTU API is used.
      if (announcements.length === 0) {
        return this.getFallbackData(page);
      }

      const totalPages = this.parsePagination($);

      const result = {
        announcements,
        page,
        totalPages,
        totalItems: announcements.length,
        fetchedAt: new Date().toISOString(),
      };

      this.cache.set(cacheKey, { data: result, time: Date.now() });
      this.lastFetch = new Date();

      return result;
    } catch (error) {
      console.error('KTU scraping failed:', error.message);
      return this.getFallbackData(page);
    }
  }

  /**
   * Scrape all announcements across all pages
   */
  async scrapeAllAnnouncements(maxPages = 5) {
    if (this.isScraping) {
      return { status: 'already_scraping', message: 'Scrape in progress' };
    }

    this.isScraping = true;
    const allAnnouncements = [];

    try {
      for (let page = 1; page <= maxPages; page++) {
        const result = await this.scrapeAnnouncements(page);
        allAnnouncements.push(...result.announcements);

        if (page >= result.totalPages || result.announcements.length === 0) break;

        // Be respectful - wait between pages
        await new Promise(r => setTimeout(r, 1000));
      }

      const unique = this.deduplicate(allAnnouncements);

      this.emit('scrape-complete', {
        count: unique.length,
        timestamp: new Date().toISOString(),
      });

      return {
        announcements: unique,
        totalItems: unique.length,
        pagesScraped: Math.min(maxPages, allAnnouncements.length > 0 ? maxPages : 1),
        fetchedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Full scrape failed:', error.message);
      return this.getFallbackData(1);
    } finally {
      this.isScraping = false;
    }
  }

  /**
   * Scrape circulars/notifications
   */
  async scrapeCirculars() {
    const cacheKey = 'circulars';
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.time < this.CACHE_TTL) {
      return cached.data;
    }

    try {
      const html = await this.fetchWithRetry(KTU_CIRCULARS_URL);
      const $ = cheerio.load(html);

      const circulars = [];

      // Look for notification/circular links
      $('a').each((i, elem) => {
        const $a = $(elem);
        const href = $a.attr('href') || '';
        const title = $a.text().trim();

        if (
          title.length > 10 &&
          (href.includes('notification') || href.includes('circular') || href.includes('.pdf'))
        ) {
          circulars.push({
            id: `ktu-circ-${Date.now()}-${i}`,
            title,
            link: href.startsWith('http') ? href : `${KTU_BASE_URL}/${href}`,
            date: new Date().toISOString(),
            type: 'circular',
            category: 'circular',
            source: 'KTU',
            important: this.isImportant(title),
          });
        }
      });

      const result = {
        circulars: this.deduplicate(circulars),
        fetchedAt: new Date().toISOString(),
      };

      this.cache.set(cacheKey, { data: result, time: Date.now() });
      return result;
    } catch (error) {
      console.error('Circulars scraping failed:', error.message);
      return { circulars: this.getFallbackCirculars(), fetchedAt: new Date().toISOString() };
    }
  }

  /**
   * Scrape exam results
   */
  async scrapeResults() {
    const cacheKey = 'results';
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.time < this.CACHE_TTL) {
      return cached.data;
    }

    try {
      const html = await this.fetchWithRetry(KTU_RESULTS_URL);
      const $ = cheerio.load(html);

      const results = [];

      $('a, tr').each((i, elem) => {
        const $elem = $(elem);
        const title = $elem.text().trim();
        const link = $elem.attr('href') || $elem.find('a').attr('href');

        if (title.length > 10 && (title.toLowerCase().includes('result') || title.toLowerCase().includes('published'))) {
          results.push({
            id: `ktu-res-${Date.now()}-${i}`,
            title,
            link: link ? (link.startsWith('http') ? link : `${KTU_BASE_URL}/${link}`) : null,
            date: new Date().toISOString(),
            type: 'result',
            source: 'KTU',
          });
        }
      });

      return {
        results: this.deduplicate(results).slice(0, 30),
        fetchedAt: new Date().toISOString(),
      };
    } catch (error) {
      return { results: [], fetchedAt: new Date().toISOString() };
    }
  }

  /**
   * Scrape events/academic calendar
   */
  async scrapeEvents() {
    try {
      const html = await this.fetchWithRetry(KTU_EVENTS_URL);
      const $ = cheerio.load(html);

      const events = [];

      $('article, .event, .views-row, .item').each((i, elem) => {
        const $elem = $(elem);
        const title = $elem.find('h2, h3, h4, a').first().text().trim();
        const date = $elem.find('.date, time, span').first().text().trim();

        if (title.length > 5) {
          events.push({
            id: `ktu-event-${Date.now()}-${i}`,
            title,
            date: this.parseDate(date) || new Date().toISOString(),
            type: 'event',
            source: 'KTU',
          });
        }
      });

      return { events: this.deduplicate(events), fetchedAt: new Date().toISOString() };
    } catch (error) {
      return { events: [], fetchedAt: new Date().toISOString() };
    }
  }

  /**
   * Curated catalogue used by the portal and AI as a stable directory. It is
   * not a replacement for the official PDF curriculum or a live notification
   * feed; each item keeps the official KTU page for verification.
   */
  getCurriculumCatalogue() {
    return {
      curricula: [
        {
          id: 'btech-2019-cse', scheme: 'B.Tech 2019 Scheme', branch: 'Computer Science and Engineering',
          description: 'Archive/demo curriculum entry for students admitted under the 2019 scheme. Confirm the applicable revision and course codes with the college before registration.',
          source: 'Local catalogue', officialUrl: 'https://ktu.edu.in/academics/scheme', status: 'archive'
        },
        {
          id: 'btech-2024-group-a', scheme: 'B.Tech 2024 Curriculum', branch: 'Group A',
          description: 'Official KTU curriculum directory entry. The university page provides the Group A curriculum document.',
          source: 'KTU official curriculum directory', officialUrl: 'https://ktu.edu.in/academics/branchcurriculum/hardcoded-btech', status: 'official-directory'
        },
        {
          id: 'btech-2024-group-b', scheme: 'B.Tech 2024 Curriculum', branch: 'Group B / C / D',
          description: 'Official KTU curriculum directory entry. Select the relevant group and branch on the KTU curriculum page.',
          source: 'KTU official curriculum directory', officialUrl: 'https://ktu.edu.in/academics/branchcurriculum/hardcoded-btech', status: 'official-directory'
        }
      ],
      semesterStructure: [
        { semester: 'S1-S2', title: 'Common Engineering Foundation', areas: ['Engineering Mathematics', 'Physics/Chemistry', 'Programming Fundamentals', 'Engineering Graphics', 'Basic Electrical/Electronics', 'Communication and Workshops'] },
        { semester: 'S3-S4', title: 'Branch Foundation', areas: ['Data Structures', 'Object-Oriented Programming', 'Database Systems', 'Discrete Mathematics', 'Computer Organisation', 'Operating Systems'] },
        { semester: 'S5-S6', title: 'Advanced Core and Electives', areas: ['Computer Networks', 'Theory of Computation', 'System Software', 'Data Communication', 'Artificial Intelligence', 'Cybersecurity', 'Professional Electives'] },
        { semester: 'S7-S8', title: 'Professional Practice', areas: ['Programme Electives', 'Seminar', 'Industrial Training/Internship', 'Comprehensive Viva', 'Major Project'] }
      ],
      courseCatalogue: [
        { code: 'CS301', name: 'Theory of Computation', area: 'Computer Science core', faculty: 'Dr. John Doe' },
        { code: 'CS303', name: 'System Software', area: 'Computer Science core', faculty: 'Dr. John Doe' },
        { code: 'CS307', name: 'Data Communication', area: 'Networks', faculty: 'Dr. John Doe' },
        { code: 'EC301', name: 'Analog and Digital Communication', area: 'Electronics core', faculty: 'Dr. Rajesh Kumar' },
        { code: 'EC303', name: 'Digital Signal Processing', area: 'Electronics core', faculty: 'Dr. Rajesh Kumar' },
        { code: 'EC305', name: 'Microcontrollers and Embedded Systems', area: 'Embedded systems', faculty: 'Dr. Rajesh Kumar' }
      ],
      syllabusSamples: [
        { code: 'CS301', title: 'Data Structures and Algorithms', source: 'Local demo syllabus', document: 'ktu_curriculum_cse.md' },
        { code: 'CS302', title: 'Operating Systems', source: 'Local demo syllabus', document: 'ktu_curriculum_cse.md' },
        { code: 'CS303', title: 'Database Management Systems', source: 'Local demo syllabus', document: 'ktu_curriculum_cse.md' }
      ],
      fetchedAt: new Date().toISOString(),
      isFallback: true
    };
  }

  // ─── Helper Methods ───

  categorizeItem(title) {
    const lower = title.toLowerCase();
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
    const keywords = ['urgent', 'important', 'mandatory', 'deadline', 'last date', 'results published', 'exam schedule'];
    return keywords.some(kw => title.toLowerCase().includes(kw));
  }

  parseDate(dateStr) {
    if (!dateStr) return null;
    // Try parsing various date formats
    const cleaned = dateStr.replace(/[^\d\-\/\.\s\w:]/g, '').trim();
    const d = new Date(cleaned);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }

  parsePagination($) {
    // Look for pagination elements
    const lastPage = $('a[href*="page="], .pagination a, .pager a').last().attr('href');
    if (lastPage) {
      const match = lastPage.match(/page=(\d+)/) || lastPage.match(/start=(\d+)/);
      if (match) return Math.floor(parseInt(match[1]) / 15) + 1;
    }
    return 1;
  }

  deduplicate(items) {
    const seen = new Set();
    return items.filter(item => {
      const key = item.title?.substring(0, 50);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  getFallbackData(page) {
    // Return mock data that simulates real KTU announcements
    const now = new Date();
    const mockAnnouncements = [
      { id: 'ktu-fb-1', title: 'B.Tech S7 (R,S) Exam Results Published', description: 'Results of B.Tech Seventh Semester (Regulation/Scheme) December 2025 examinations have been published. Students can check results in the student portal.', date: new Date(now - 86400000).toISOString(), type: 'exam', category: 'result', source: 'KTU', important: true, link: 'https://ktu.edu.in/results' },
      { id: 'ktu-fb-2', title: 'Academic Calendar 2025-26 Odd Semester', description: 'The academic calendar for the odd semester (July-December 2025) has been published. All colleges are directed to follow the schedule strictly.', date: new Date(now - 172800000).toISOString(), type: 'academic', category: 'academic', source: 'KTU', important: true, link: 'https://ktu.edu.in/academics' },
      { id: 'ktu-fb-3', title: 'Examination Fee Payment Deadline Extended', description: 'The deadline for examination fee payment for S3, S5, S7 examinations has been extended to August 30, 2026. Late fee applicable after the deadline.', date: new Date(now - 259200000).toISOString(), type: 'fee', category: 'fee', source: 'KTU', important: true, link: 'https://ktu.edu.in/exams' },
      { id: 'ktu-fb-4', title: 'Circular: Anti-Ragging Committee Formation', description: 'All affiliated colleges must constitute Anti-Ragging Committees and submit compliance reports before September 15, 2026.', date: new Date(now - 345600000).toISOString(), type: 'circular', category: 'circular', source: 'KTU', important: false, link: 'https://ktu.edu.in/notifications' },
      { id: 'ktu-fb-5', title: 'Workshop on Outcome-Based Education (OBE)', description: 'A three-day workshop on Outcome-Based Education will be conducted from September 5-7, 2026 at KTU headquarters. Registration through online portal.', date: new Date(now - 432000000).toISOString(), type: 'academic', category: 'event', source: 'KTU', important: false, link: 'https://ktu.edu.in/events' },
      { id: 'ktu-fb-6', title: 'Campus Recruitment Drive - TCS', description: 'TCS will conduct campus recruitment for 2026 batch. Eligible students with CGPA >= 6.0 can register through the placement portal.', date: new Date(now - 518400000).toISOString(), type: 'placement', category: 'placement', source: 'KTU', important: false, link: 'https://ktu.edu.in/placements' },
      { id: 'ktu-fb-7', title: 'National Holiday: Onam Celebration', description: 'All KTU affiliated colleges will remain closed on September 15, 2026 on account of Onam festival.', date: new Date(now - 604800000).toISOString(), type: 'holiday', category: 'holiday', source: 'KTU', important: false },
      { id: 'ktu-fb-8', title: 'S5 Supplementary Exam Results Published', description: 'Results of B.Tech Fifth Semester Supplementary Examinations have been published. Check student portal for detailed marks.', date: new Date(now - 691200000).toISOString(), type: 'exam', category: 'result', source: 'KTU', important: true, link: 'https://ktu.edu.in/results' },
      { id: 'ktu-fb-9', title: 'Curriculum Revision Notice - 2025 Scheme', description: 'The Board of Studies has recommended revisions to the B.Tech curriculum for 2025 scheme. Updated syllabus will be available from next semester.', date: new Date(now - 777600000).toISOString(), type: 'academic', category: 'academic', source: 'KTU', important: false, link: 'https://ktu.edu.in/academics' },
      { id: 'ktu-fb-10', title: 'Sports Meet: KTU Inter-College Championship', description: 'KTU Inter-College Sports Championship 2026 will be held from October 10-15. Colleges must register teams by September 30.', date: new Date(now - 864000000).toISOString(), type: 'academic', category: 'event', source: 'KTU', important: false, link: 'https://ktu.edu.in/events' },
      { id: 'ktu-fb-11', title: 'Mandatory: Internal Assessment Marks Upload', description: 'All colleges must upload internal assessment marks for S3, S5, S7 students before September 20, 2026. Late uploads will not be accepted.', date: new Date(now - 950400000).toISOString(), type: 'circular', category: 'circular', source: 'KTU', important: true },
      { id: 'ktu-fb-12', title: 'Research Fellowship Applications Open', description: 'Applications for KTU Research Fellowships are now open. Deadline: October 15, 2026. Apply through the research portal.', date: new Date(now - 1036800000).toISOString(), type: 'academic', category: 'announcement', source: 'KTU', important: false, link: 'https://ktu.edu.in/research' },
      { id: 'ktu-fb-13', title: 'S7 Project Submission Guidelines', description: 'Updated guidelines for B.Tech S7 project submission have been published. Teams must register projects by August 25, 2026.', date: new Date(now - 1123200000).toISOString(), type: 'academic', category: 'academic', source: 'KTU', important: false },
      { id: 'ktu-fb-14', title: 'Fee Structure Update for 2026-27', description: 'Revised fee structure for B.Tech programs for the academic year 2026-27 has been published. Check the admissions section for details.', date: new Date(now - 1209600000).toISOString(), type: 'fee', category: 'fee', source: 'KTU', important: false, link: 'https://ktu.edu.in/fees' },
      { id: 'ktu-fb-15', title: 'Urgent: Server Maintenance Notice', description: 'KTU portal will be under maintenance on August 25, 2026 from 11 PM to 6 AM. Student and college logins will be unavailable.', date: new Date(now - 1296000000).toISOString(), type: 'circular', category: 'circular', source: 'KTU', important: true },
    ];

    return {
      announcements: mockAnnouncements,
      page,
      totalPages: 3,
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
