const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT accounts.*, users.username, users.first_name 
      FROM accounts 
      JOIN users ON accounts.user_id = users.id 
      ORDER BY accounts.id ASC
    `);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM accounts WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Шот табылмады' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

router.post('/', async (req, res) => {
  const { user_id, name, type, balance, currency } = req.body;

  if (!user_id || !name || !type) {
    return res.status(400).json({ error: 'user_id, name және type өрістері міндетті!' });
  }

  if (isNaN(user_id)) {
    return res.status(400).json({ error: 'user_id сан болуы тиіс!' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO accounts (user_id, name, type, balance, currency) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [user_id, name, type, balance || 0.00, currency || 'KZT']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Шотты қосу кезінде қате шықты (мүмкін көрсетілген user_id жоқ)' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, type, balance, currency } = req.body;

  try {
    const result = await pool.query(
      `UPDATE accounts SET name = $1, type = $2, balance = $3, currency = $4 
       WHERE id = $5 RETURNING *`,
      [name, type, balance, currency, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Өзгертілетін шот табылмады' });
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
    const result = await pool.query('DELETE FROM accounts WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Жойылатын шот табылмады' });
    }
    res.status(200).json({ message: 'Шот сәтті өшірілді', deleted: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

module.exports = router;