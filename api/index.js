import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import serverless from 'serverless-http';
import { pool, init } from './db.js';

const app = express();
app.use(express.json());
app.use(cors());

await init();

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/api/todos', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, text, completed, created_at FROM todos ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

app.post('/api/todos', async (req, res) => {
  const { text } = req.body || {};
  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Text is required' });
  }
  try {
    const { rows } = await pool.query(
      'INSERT INTO todos (text) VALUES ($1) RETURNING id, text, completed, created_at',
      [text.trim()]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create todo' });
  }
});

app.patch('/api/todos/:id/toggle', async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query(
      'UPDATE todos SET completed = NOT completed WHERE id = $1 RETURNING id, text, completed, created_at',
      [id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle todo' });
  }
});

app.delete('/api/todos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM todos WHERE id = $1', [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

export default serverless(app);

export { app };

if (process.env.LOCAL_SERVER === 'true') {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });
}