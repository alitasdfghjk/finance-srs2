const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY id ASC');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Санат табылмады' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

router.post('/', async (req, res) => {
  const { name, type, icon } = req.body;

  if (!name || !type) {
    return res.status(400).json({ error: 'Санат аты мен түрі (name, type) міндетті!' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO categories (name, type, icon) VALUES ($1, $2, $3) RETURNING *',
      [name, type, icon]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Санатты қосу кезінде қате шықты' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, type, icon } = req.body;

  try {
    const result = await pool.query(
      `UPDATE categories SET name = $1, type = $2, icon = $3 WHERE id = $4 RETURNING *`,
      [name, type, icon, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Өзгертілетін санат табылмады' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Жойылатын санат табылмады' });
    }
    res.status(200).json({ message: 'Санат сәтті өшірілді', deleted: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

module.exports = router;