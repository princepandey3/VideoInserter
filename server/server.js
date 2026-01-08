import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import videoRoutes from './routes/video.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/video', videoRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'B-Roll Inserter API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
