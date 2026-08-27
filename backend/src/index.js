import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import authRouter from './routes/auth.js';
import studentRouter from './routes/student.js';
import facultyRouter from './routes/faculty.js';
import adminRouter from './routes/admin.js';
import studentPortalRouter from './routes/studentPortal.js';
import parentRouter from './routes/parent.js';
import feesRouter from './routes/fees.js';
import examsRouter from './routes/exams.js';
import ktuRouter from './routes/ktu.js';
import ktuScraper from './services/ktuScraper.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend Vite client (usually on http://localhost:5173)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// API route groups
app.use('/api/auth', authRouter);
app.use('/api/student', studentRouter);
app.use('/api/faculty', facultyRouter);
app.use('/api/admin', adminRouter);
app.use('/api/student-portal', studentPortalRouter);
app.use('/api/parent', parentRouter);
app.use('/api/fees', feesRouter);
app.use('/api/exams', examsRouter);
app.use('/api/ktu', ktuRouter);

// Global search endpoint
app.get('/api/search', async (req, res) => {
  try {
    const query = (req.query.q || '').toLowerCase().trim();
    if (!query) return res.json({ results: [], query: '' });

    // Search KTU announcements
    const ktuData = await ktuScraper.scrapeAnnouncements(1);
    const ktuResults = (ktuData.announcements || []).filter(item =>
      item.title?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query)
    ).map(item => ({ ...item, searchType: 'ktu' }));

    res.json({ results: ktuResults, total: ktuResults.length, query });
  } catch (error) {
    res.json({ results: [], query: req.query.q, error: 'Search partially failed' });
  }
});

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Fallback error handler
app.use((err, req, res, next) => {
  console.error('Express caught error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  });
});

// Create HTTP server
const server = createServer(app);

// WebSocket server for real-time notifications
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws, req) => {
  console.log('WebSocket client connected');

  // Send welcome message
  ws.send(JSON.stringify({
    type: 'connected',
    message: 'Connected to ETLab real-time notifications',
    timestamp: new Date().toISOString(),
  }));

  ws.on('close', () => {
    console.log('WebSocket client disconnected');
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err.message);
  });
});

// Broadcast to all connected clients
function broadcast(data) {
  wss.clients.forEach(client => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
}

// Listen for KTU scraper events
ktuScraper.on('scrape-complete', (data) => {
  broadcast({ type: 'ktu-update', ...data });
});

// Periodic scrape every 30 minutes (in production)
if (process.env.NODE_ENV === 'production') {
  setInterval(() => {
    ktuScraper.scrapeAnnouncements(1).then(result => {
      if (result.announcements?.length > 0) {
        broadcast({ type: 'ktu-update', count: result.announcements.length });
      }
    }).catch(() => {});
  }, 30 * 60 * 1000);
}

server.listen(PORT, () => {
  console.log(`ETLab ERP running on http://localhost:${PORT}`);
  console.log(`WebSocket server on ws://localhost:${PORT}/ws`);
});
