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

console.log(`📊 Conectando ao banco: ${process.env.DB_NAME} em ${process.env.DB_HOST}`);

// Testar conexão
try {
  const connection = await pool.getConnection();
  const [result] = await connection.query('SELECT COUNT(*) as count FROM foods');
  console.log(`✅ Banco conectado! ${result[0].count} alimentos encontrados`);
  connection.release();
} catch (error) {
  console.error('❌ Erro ao conectar ao banco:', error.message);
}

// API: Obter todos os alimentos
app.get('/api/foods', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM foods ORDER BY name');
    connection.release();
    console.log(`✅ GET /api/foods - ${rows.length} alimentos retornados`);
    res.json(rows);
  } catch (error) {
    console.error('❌ Erro ao buscar alimentos:', error.message);
    res.status(500).json({ error: 'Erro ao buscar alimentos', details: error.message });
  }
});

// API: Buscar alimentos por categoria
app.get('/api/foods/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM foods WHERE category = ? ORDER BY name',
      [category]
    );
    connection.release();
    console.log(`✅ GET /api/foods/category/${category} - ${rows.length} alimentos retornados`);
    res.json(rows);
  } catch (error) {
    console.error('❌ Erro ao buscar por categoria:', error.message);
    res.status(500).json({ error: 'Erro ao buscar alimentos', details: error.message });
  }
});

// API: Buscar alimentos por nome
app.get('/api/foods/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM foods WHERE LOWER(name) LIKE LOWER(?) ORDER BY name',
      [`%${query}%`]
    );
    connection.release();
    console.log(`✅ GET /api/foods/search/${query} - ${rows.length} alimentos retornados`);
    res.json(rows);
  } catch (error) {
    console.error('❌ Erro ao buscar alimentos:', error.message);
    res.status(500).json({ error: 'Erro ao buscar alimentos', details: error.message });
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
    console.log(`✅ GET /api/categories - ${categories.length} categorias retornadas`);
    res.json(categories);
  } catch (error) {
    console.error('❌ Erro ao buscar categorias:', error.message);
    res.status(500).json({ error: 'Erro ao buscar categorias', details: error.message });
  }
});

// API: Adicionar consumo de alimento
app.post('/api/consumption', async (req, res) => {
  try {
    const { userId, foodId, portionSizeGrams, calories } = req.body;
    const connection = await pool.getConnection();
    const result = await connection.query(
      'INSERT INTO foodConsumption (userId, foodId, portionSizeGrams, calories) VALUES (?, ?, ?, ?)',
      [userId || 1, foodId, portionSizeGrams, calories]
    );
    connection.release();
    console.log(`✅ POST /api/consumption - Consumo adicionado`);
    res.json({ success: true, id: result[0].insertId });
  } catch (error) {
    console.error('❌ Erro ao adicionar consumo:', error.message);
    res.status(500).json({ error: 'Erro ao adicionar consumo', details: error.message });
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
       WHERE fc.userId = ? AND DATE(fc.consumedAt) = ?
       ORDER BY fc.consumedAt DESC`,
      [userId, today]
    );
    connection.release();
    
    const totalCalories = rows.reduce((sum, row) => sum + row.calories, 0);
    const estimatedWeightGain = (totalCalories / 7700).toFixed(2);
    
    console.log(`✅ GET /api/consumption/${userId} - ${rows.length} itens retornados`);
    res.json({
      items: rows,
      totalCalories,
      estimatedWeightGain,
    });
  } catch (error) {
    console.error('❌ Erro ao buscar consumo:', error.message);
    res.status(500).json({ error: 'Erro ao buscar consumo', details: error.message });
  }
});

// API: Remover consumo
app.delete('/api/consumption/:consumptionId', async (req, res) => {
  try {
    const { consumptionId } = req.params;
    const connection = await pool.getConnection();
    await connection.query('DELETE FROM foodConsumption WHERE id = ?', [consumptionId]);
    connection.release();
    console.log(`✅ DELETE /api/consumption/${consumptionId} - Consumo removido`);
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Erro ao remover consumo:', error.message);
    res.status(500).json({ error: 'Erro ao remover consumo', details: error.message });
  }
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [result] = await connection.query('SELECT 1');
    connection.release();
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

// Fallback para SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/public/index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor Nutrimath rodando em http://localhost:${PORT}`);
  console.log(`📱 Acesse em seu navegador para usar a calculadora!\n`);
});

