const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT budgets.*, users.username, categories.name AS category_name 
      FROM budgets 
      JOIN users ON budgets.user_id = users.id 
      JOIN categories ON budgets.category_id = categories.id 
      ORDER BY budgets.id ASC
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
    const result = await pool.query('SELECT * FROM budgets WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Бюджет табылмады' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

router.post('/', async (req, res) => {
  const { user_id, category_id, amount, period, start_date, end_date } = req.body;

  if (!user_id || !category_id || !amount || !period) {
    return res.status(400).json({ error: 'user_id, category_id, amount және period міндетті өрістер!' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO budgets (user_id, category_id, amount, period, start_date, end_date) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [user_id, category_id, amount, period, start_date, end_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Бюджетті қосу кезінде қате орын алды' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { amount, period, start_date, end_date } = req.body;

  try {
    const result = await pool.query(
      `UPDATE budgets SET amount = $1, period = $2, start_date = $3, end_date = $4 
       WHERE id = $5 RETURNING *`,
      [amount, period, start_date, end_date, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Өзгертілетін бюджет табылмады' });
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
    const result = await pool.query('DELETE FROM budgets WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Жойылатын бюджет табылмады' });
    }
    res.status(200).json({ message: 'Бюджет сәтті өшірілді', deleted: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

module.exports = router;