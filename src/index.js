import 'dotenv/config'
import helmet from 'helmet'
import cors from 'cors'
import compression from 'compression'
import express, { json } from 'express';
import geocodeRoutes from './routes/geocode.js';
import './utils/keepAlive.js'

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet())
app.use(compression())
app.use(json());

// Routes
app.use('/api', geocodeRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Geocoding API running on port http://localhost:${PORT}`);
});