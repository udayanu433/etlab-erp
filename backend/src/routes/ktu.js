import { Router } from 'express';
import ktuScraper from '../services/ktuScraper.js';

const router = Router();

// In-memory storage for WebSocket-connected clients
let wsClients = new Set();

/**
 * GET /api/ktu/announcements
 * Fetch announcements with pagination
 */
router.get('/announcements', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const result = await ktuScraper.scrapeAnnouncements(page);
    res.json(result);
  } catch (error) {
    console.error('KTU announcements error:', error);
    res.status(500).json({ error: 'Failed to fetch KTU announcements' });
  }
});

/**
 * GET /api/ktu/announcements/all
 * Fetch all announcements across pages
 */
router.get('/announcements/all', async (req, res) => {
  try {
    const maxPages = parseInt(req.query.pages) || 5;
    const result = await ktuScraper.scrapeAllAnnouncements(maxPages);
    res.json(result);
  } catch (error) {
    console.error('KTU full scrape error:', error);
    res.status(500).json({ error: 'Failed to fetch all KTU announcements' });
  }
});

/**
 * GET /api/ktu/circulars
 * Fetch circulars and notifications
 */
router.get('/circulars', async (req, res) => {
  try {
    const result = await ktuScraper.scrapeCirculars();
    res.json(result);
  } catch (error) {
    console.error('KTU circulars error:', error);
    res.status(500).json({ error: 'Failed to fetch KTU circulars' });
  }
});

/**
 * GET /api/ktu/results
 * Fetch exam results
 */
router.get('/results', async (req, res) => {
  try {
    const result = await ktuScraper.scrapeResults();
    res.json(result);
  } catch (error) {
    console.error('KTU results error:', error);
    res.status(500).json({ error: 'Failed to fetch KTU results' });
  }
});

/**
 * GET /api/ktu/events
 * Fetch events/academic calendar
 */
router.get('/events', async (req, res) => {
  try {
    const result = await ktuScraper.scrapeEvents();
    res.json(result);
  } catch (error) {
    console.error('KTU events error:', error);
    res.status(500).json({ error: 'Failed to fetch KTU events' });
  }
});

/**
 * GET /api/ktu/curricula
 * Stable curriculum and syllabus directory, with official source links.
 */
router.get('/curricula', (req, res) => {
  res.json(ktuScraper.getCurriculumCatalogue());
});

/**
 * GET /api/ktu/all
 * Fetch everything combined
 */
router.get('/all', async (req, res) => {
  try {
    const [announcements, circulars, results] = await Promise.all([
      ktuScraper.scrapeAnnouncements(1),
      ktuScraper.scrapeCirculars(),
      ktuScraper.scrapeResults(),
    ]);

    res.json({
      announcements: announcements.announcements || [],
      circulars: circulars.circulars || [],
      results: results.results || [],
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('KTU combined fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch KTU data' });
  }
});

/**
 * GET /api/ktu/search
 * Search across all KTU announcements
 */
router.get('/search', async (req, res) => {
  try {
    const query = (req.query.q || '').toLowerCase().trim();
    if (!query) {
      return res.json({ results: [], query: '' });
    }

    const data = await ktuScraper.scrapeAllAnnouncements(3);
    const allItems = data.announcements || [];

    const filtered = allItems.filter(item =>
      item.title?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query) ||
      item.category?.toLowerCase().includes(query)
    );

    res.json({
      results: filtered,
      total: filtered.length,
      query,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ error: 'Search failed' });
  }
});

/**
 * POST /api/ktu/scrape
 * Force a fresh scrape (admin use)
 */
router.post('/scrape', async (req, res) => {
  try {
    const result = await ktuScraper.scrapeAllAnnouncements(5);
    res.json({
      status: 'ok',
      message: `Scraped ${result.announcements?.length || 0} announcements`,
      ...result,
    });
  } catch (error) {
    res.status(500).json({ error: 'Scrape failed' });
  }
});

export default router;
