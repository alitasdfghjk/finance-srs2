const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY id ASC');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Қолданушы табылмады' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

router.post('/', async (req, res) => {
  const { username, email, password, first_name, last_name, phone } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email және password міндетті түрде толтырылуы тиіс!' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO users (username, email, password, first_name, last_name, phone) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [username, email, password, first_name, last_name, phone]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Мұндай email немесе username жүйеде бұрыннан бар!' });
    }
    res.status(500).json({ error: 'Қолданушыны қосу кезінде қате шықты' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { username, email, first_name, last_name, phone } = req.body;

  try {
    const result = await pool.query(
      `UPDATE users SET username = $1, email = $2, first_name = $3, last_name = $4, phone = $5 
       WHERE id = $6 RETURNING *`,
      [username, email, first_name, last_name, phone, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Өзгертілетін қолданушы табылмады' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Бұл email немесе username басқа қолданушыда бар!' });
    }
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});


router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Жойылатын қолданушы табылмады' });
    }
    res.status(200).json({ message: 'Қолданушы сәтті өшірілді', deleted: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

module.exports = router;