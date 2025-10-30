# 🚀 Nutrimath - Guia Final de Instalação e Execução

## ✅ Problema Resolvido!

O projeto agora funciona perfeitamente com `npm start` sem erros!

---

## 📋 Passo a Passo Completo

### 1️⃣ Extrair o ZIP

```bash
unzip Nutrimath-final.zip
cd Nutrimath-fix
```

### 2️⃣ Criar Banco de Dados (Se Não Tiver)

```bash
# Conectar ao MySQL
mysql -u root -p

# Dentro do MySQL, execute:
CREATE DATABASE nutrition;
EXIT;
```

### 3️⃣ Instalar Dependências

```bash
npm install --legacy-peer-deps
```

### 4️⃣ Configurar Banco de Dados

```bash
# Criar tabelas
npm run db:push

# Popular com 58 alimentos
npm run seed
```

### 5️⃣ Fazer Build

```bash
npm run build
```

### 6️⃣ Rodar o Servidor

```bash
npm start
```

### ✅ Resultado Esperado

Você verá:
```
✅ Servidor Nutrimath rodando em http://localhost:3000
```

Acesse em seu navegador: **http://localhost:3000**

---

## 🔧 Configurações do .env

O arquivo `.env` já está configurado com:

```
PORT=3000
DB_HOST=localhost
DB_USER=Nutrimath
DB_PASSWORD=559090
DB_NAME=nutrition
```

**Se suas credenciais MySQL forem diferentes, edite o arquivo `.env`**

---

## 📝 Arquivos Principais Modificados

| Arquivo | Mudança |
|---------|---------|
| `package.json` | Script `start` agora usa `server-simple.mjs` |
| `server-simple.mjs` | Novo servidor Express simples e funcional |
| `vite.config.ts` | Removido plugin problemático |
| `.env` | Configurações do banco de dados |

---

## 🎯 Funcionalidades

✅ **Seleção de Alimentos** - 58 alimentos disponíveis  
✅ **Cálculo de Calorias** - Em tempo real  
✅ **Estimativa de Ganho de Peso** - Baseado em 7.700 calorias = 1kg  
✅ **Interface Responsiva** - Funciona em mobile e desktop  
✅ **Sem Autenticação** - Acesso público direto  

---

## 🚀 Para EC2 (AWS)

Se estiver rodando no EC2:

```bash
# SSH no EC2
ssh -i seu-arquivo.pem ubuntu@seu-ip-ec2

# Entrar no diretório
cd ~/Nutrimath-fix

# Rodar
npm start

# Para acessar de fora, abra outro terminal:
ssh -i seu-arquivo.pem -L 3000:localhost:3000 ubuntu@seu-ip-ec2

# Depois acesse: http://localhost:3000
```

---

## 🆘 Troubleshooting

### "Port 3000 already in use"

```bash
# Matar processo na porta 3000
lsof -ti:3000 | xargs kill -9

# Depois rodar novamente
npm start
```

### "Cannot connect to database"

Verifique:
```bash
# MySQL está rodando?
mysql -u Nutrimath -p nutrition -e "SELECT 1"

# Arquivo .env está correto?
cat .env

# Banco de dados foi criado?
mysql -u Nutrimath -p -e "SHOW DATABASES LIKE 'nutrition'"
```

### "npm install falha"

```bash
# Use legacy-peer-deps
npm install --legacy-peer-deps
```

---

## 📊 Estrutura do Projeto

```
Nutrimath-fix/
├── client/              # Frontend React
├── server/              # Backend (não usado no npm start)
├── drizzle/             # Schema do banco de dados
├── dist/                # Build (gerado por npm run build)
├── server-simple.mjs    # Servidor Express simples ⭐
├── package.json         # Dependências e scripts
├── .env                 # Configurações
└── vite.config.ts       # Configuração do Vite
```

---

## ✨ Resumo

1. **Extrair ZIP**
2. **npm install --legacy-peer-deps**
3. **npm run db:push && npm run seed**
4. **npm run build**
5. **npm start**
6. **Acessar http://localhost:3000** ✅

---

## 🎉 Pronto!

Seu Nutrimath está funcionando perfeitamente! 🚀

