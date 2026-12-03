const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT transactions.*, users.username, categories.name AS category_name 
      FROM transactions 
      JOIN users ON transactions.user_id = users.id 
      JOIN categories ON transactions.category_id = categories.id 
      ORDER BY transactions.id DESC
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
    const result = await pool.query('SELECT * FROM transactions WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Транзакция табылмады' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

router.post('/', async (req, res) => {
  const { user_id, category_id, amount, transaction_type, description, transaction_date } = req.body;

  if (!user_id || !category_id || !amount || !transaction_type) {
    return res.status(400).json({ error: 'user_id, category_id, amount және transaction_type міндетті!' });
  }

  if (amount <= 0) {
    return res.status(400).json({ error: 'Сома 0-ден үлкен болуы тиіс!' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO transactions (user_id, category_id, amount, transaction_type, description, transaction_date) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [user_id, category_id, amount, transaction_type, description, transaction_date || new Date()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: 'Транзакцияны қосу кезінде қате орын алды' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { amount, description, transaction_type } = req.body;

  try {
    const result = await pool.query(
      `UPDATE transactions SET amount = $1, description = $2, transaction_type = $3 
       WHERE id = $4 RETURNING *`,
      [amount, description, transaction_type, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Транзакция табылмады' });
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
    const result = await pool.query('DELETE FROM transactions WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Транзакция табылмады' });
    }
    res.status(200).json({ message: 'Транзакция сәтті өшірілді', deleted: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Серверде қате орын алды' });
  }
});

module.exports = router;