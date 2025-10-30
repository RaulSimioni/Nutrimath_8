#!/usr/bin/env node

import 'dotenv/config';
import express from 'express';
import mysql from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist/public')));

// Pool de conexão MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nutrition',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// API: Obter todos os alimentos
app.get('/api/foods', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM foods');
    connection.release();
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar alimentos:', error.message);
    res.status(500).json({ error: 'Erro ao buscar alimentos' });
  }
});

// API: Buscar alimentos por categoria
app.get('/api/foods/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM foods WHERE category = ?',
      [category]
    );
    connection.release();
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar por categoria:', error.message);
    res.status(500).json({ error: 'Erro ao buscar alimentos' });
  }
});

// API: Buscar alimentos por nome
app.get('/api/foods/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM foods WHERE LOWER(name) LIKE LOWER(?)',
      [`%${query}%`]
    );
    connection.release();
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar alimentos:', error.message);
    res.status(500).json({ error: 'Erro ao buscar alimentos' });
  }
});

// API: Obter categorias
app.get('/api/categories', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT DISTINCT category FROM foods ORDER BY category'
    );
    connection.release();
    const categories = rows.map(row => row.category);
    res.json(categories);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error.message);
    res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
});

// API: Adicionar consumo de alimento
app.post('/api/consumption', async (req, res) => {
  try {
    const { userId, foodId, portionSizeGrams, calories } = req.body;
    const connection = await pool.getConnection();
    await connection.query(
      'INSERT INTO foodConsumption (userId, foodId, portionSizeGrams, calories) VALUES (?, ?, ?, ?)',
      [userId, foodId, portionSizeGrams, calories]
    );
    connection.release();
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao adicionar consumo:', error.message);
    res.status(500).json({ error: 'Erro ao adicionar consumo' });
  }
});

// API: Obter consumo do dia
app.get('/api/consumption/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const connection = await pool.getConnection();
    const today = new Date().toISOString().split('T')[0];
    const [rows] = await connection.query(
      `SELECT fc.*, f.name, f.caloriesPer100g FROM foodConsumption fc
       JOIN foods f ON fc.foodId = f.id
       WHERE fc.userId = ? AND DATE(fc.consumedAt) = ?`,
      [userId, today]
    );
    connection.release();
    
    const totalCalories = rows.reduce((sum, row) => sum + row.calories, 0);
    const estimatedWeightGain = (totalCalories / 7700).toFixed(2);
    
    res.json({
      items: rows,
      totalCalories,
      estimatedWeightGain,
    });
  } catch (error) {
    console.error('Erro ao buscar consumo:', error.message);
    res.status(500).json({ error: 'Erro ao buscar consumo' });
  }
});

// API: Remover consumo
app.delete('/api/consumption/:consumptionId', async (req, res) => {
  try {
    const { consumptionId } = req.params;
    const connection = await pool.getConnection();
    await connection.query('DELETE FROM foodConsumption WHERE id = ?', [consumptionId]);
    connection.release();
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao remover consumo:', error.message);
    res.status(500).json({ error: 'Erro ao remover consumo' });
  }
});

// Fallback para SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/public/index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor Nutrimath rodando em http://localhost:${PORT}`);
});

