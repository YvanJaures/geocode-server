import { Router } from 'express';
import {cacheMiddleware} from '../middleware/cache.js';
import provider from '../providers/index.js';
import { RateLimiting } from '../middleware/rateLimiting.js';
import { verifyKey } from '../middleware/validate.js';
const { geocodeWithFallback, reverseWithFallback,autocompleteWithFallback } = provider;

const router =Router();

const limiter = RateLimiting({ window: 60, max: 150 }); // 150 req/min

// GET /api/geocode?address=Paris France
router.get('/geocode',verifyKey, limiter, cacheMiddleware, async (req, res) => {
  const { address } = req.query;
  if (!address) return res.status(400).json({ error: 'Paramètre address requis' });

  try {
    const results = await geocodeWithFallback(address);
    res.status(200).json(results)
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

// GET /api/reverse?lat=48.8566&lon=2.3522
router.get('/reverse',verifyKey, limiter, cacheMiddleware, async (req, res) => {
  const { lat, lon } = req.query;
  if (!lat || !lon) return res.status(400).json({ error: 'lat et lon sont requis' });

  try {
    const result = await reverseWithFallback(parseFloat(lat), parseFloat(lon));
    res.status(200).json(result)
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});
// GET /api/autocomplete?q=Tour
router.get('/autocomplete', limiter, cacheMiddleware, async (req, res) => {
  const { q } = req.query;

  if (!q || q.length < 2) {
    return res.status(400).json({ error: 'Minimum 2 caractères' });
  }

  try {
    const results = await autocompleteWithFallback(q);
    res.status(200).json(results)
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});
export default router;