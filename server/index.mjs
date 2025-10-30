import 'dotenv/config';
import express from 'express';
import mysql from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../routers.js";
import { createContext } from "./_core/context.js";\nimport { serveStatic } from "./_core/vite.js"; // Adicionado para garantir que a função serveStatic esteja definida\n
// import { serveStatic, setupVite } from "./_core/vite.js"; // Removido para evitar conflito com a importação acima\n
import { registerOAuthRoutes } from "./_core/oauth.js";\n\nconst __filename = fileURLToPath(import.meta.url);\nconst __dirname = path.dirname(__filename);\n

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Configuração do Pool de conexão MySQL (Usado para o `server-final.mjs` e para o tRPC/Drizzle se não usar `DATABASE_URL`)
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

// Testar conexão (opcional, mas útil para debug)
try {
  const connection = await pool.getConnection();
  const [result] = await connection.query('SELECT COUNT(*) as count FROM foods');
  console.log(`✅ Banco conectado! ${result[0].count} alimentos encontrados`);
  connection.release();
} catch (error) {
  console.error('❌ Erro ao conectar ao banco:', error.message);
}

// Rotas tRPC
app.use(
  "/api/trpc",
  createExpressMiddleware({
    router: appRouter,
    createContext,
  })
);

// Rotas de API Diretas (Fallback ou para compatibilidade com o server-final.mjs)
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
    const categories = rows.map((row: any) => row.category);
    console.log(`✅ GET /api/categories - ${categories.length} categorias retornadas`);
    res.json(categories);
  } catch (error) {
    console.error('❌ Erro ao buscar categorias:', error.message);
    res.status(500).json({ error: 'Erro ao buscar categorias', details: error.message });
  }
});

// Outras rotas (OAuth, estáticas)
registerOAuthRoutes(app);

// desenvolvimento usa Vite, produção usa arquivos estáticos
if (process.env.NODE_ENV === "development") {
  // A função setupVite precisa de um servidor HTTP, mas não está definida aqui.
  // Vou assumir que o ambiente de produção não usa Vite e vou focar na parte estática.
  // Se for necessário rodar em dev, o usuário deve usar o script original.
  console.log("⚠️ Modo de desenvolvimento não suportado neste arquivo. Use o script original.");
  serveStatic(app); // Usar estático como fallback
} else {
  serveStatic(app);
}

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});
