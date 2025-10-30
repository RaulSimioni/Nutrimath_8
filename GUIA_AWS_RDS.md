# 🗄️ Guia Completo: AWS RDS + Nutrimath

## 📋 O Que Você Vai Fazer

1. Criar instância MySQL no AWS RDS
2. Configurar Security Groups
3. Atualizar arquivo `.env` do projeto
4. Testar conexão
5. Popular banco de dados
6. Rodar aplicação

---

## ✅ PARTE 1: Criar RDS no AWS Console

### Passo 1: Acessar AWS Console

1. Acesse: https://console.aws.amazon.com/
2. Procure por "RDS" na barra de busca
3. Clique em "RDS"

### Passo 2: Criar Banco de Dados

1. Clique em "Create database"
2. Escolha:
   - **Engine**: MySQL
   - **Version**: MySQL 8.0.x (mais recente)
   - **Templates**: Free tier (se quiser grátis)

### Passo 3: Configurar Instância

**DB instance identifier**: `nutrimath-db`

**Master username**: `admin`

**Master password**: `Nutrimath123!` (ou sua senha)

⚠️ **Copie a senha em algum lugar seguro!**

### Passo 4: Configurar Conectividade

- **Public accessibility**: YES (para acessar de fora)
- **VPC**: default
- **DB subnet group**: default
- **Security group**: Criar novo

### Passo 5: Configurar Security Group

1. Clique em "Create new security group"
2. Nome: `nutrimath-sg`
3. Descrição: "Security group para Nutrimath"

### Passo 6: Configurações Adicionais

- **Initial database name**: `nutrition`
- **Backup retention**: 7 days
- **Encryption**: Desabilitar (para teste)

### Passo 7: Criar

Clique em "Create database"

⏳ Aguarde 5-10 minutos para criar...

---

## ✅ PARTE 2: Configurar Security Group

### Passo 1: Encontrar Endpoint

1. Vá para "Databases"
2. Clique em "nutrimath-db"
3. Copie o **Endpoint** (algo como: `nutrimath-db.xxxxx.us-east-1.rds.amazonaws.com`)

### Passo 2: Abrir Porta para EC2

1. Vá para "Security Groups"
2. Selecione `nutrimath-sg`
3. Clique em "Edit inbound rules"
4. Clique em "Add rule"
5. Configure:
   - **Type**: MySQL/Aurora
   - **Port**: 3306
   - **Source**: Seu IP EC2 (ou 0.0.0.0/0 para qualquer lugar)
6. Clique em "Save rules"

---

## ✅ PARTE 3: Atualizar .env do Projeto

No seu EC2, edite o arquivo `.env`:

```bash
nano ~/Nutrimath-fix/.env
```

**Mude de:**
```
DB_HOST=localhost
DB_USER=Nutrimath
DB_PASSWORD=559090
DB_NAME=nutrition
```

**Para:**
```
DB_HOST=nutrimath-db.xxxxx.us-east-1.rds.amazonaws.com
DB_USER=admin
DB_PASSWORD=Nutrimath123!
DB_NAME=nutrition
```

⚠️ **Substitua `xxxxx.us-east-1` pelo seu endpoint real!**

Salve com: `Ctrl+O`, `Enter`, `Ctrl+X`

---

## ✅ PARTE 4: Testar Conexão

No EC2, execute:

```bash
# Instalar cliente MySQL (se não tiver)
sudo apt-get install -y mysql-client

# Testar conexão
mysql -h nutrimath-db.xxxxx.us-east-1.rds.amazonaws.com \
      -u admin \
      -pNutriamath123! \
      nutrition -e "SELECT 1;"
```

Você deve ver: `1`

---

## ✅ PARTE 5: Criar Tabelas e Popular

No EC2, execute:

```bash
cd ~/Nutrimath-fix

# Criar tabelas
npm run db:push

# Popular com 58 alimentos
npm run seed
```

---

## ✅ PARTE 6: Rodar Aplicação

```bash
# Parar servidor anterior
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

# Rodar
npm start
```

Você deve ver:
```
📊 Conectando ao banco: nutrition em nutrimath-db.xxxxx.us-east-1.rds.amazonaws.com
✅ Banco conectado! 58 alimentos encontrados
🚀 Servidor Nutrimath rodando em http://localhost:3000
```

---

## 📝 Código Necessário (Já Está Pronto!)

O arquivo `server-final.mjs` já tem toda a lógica para conectar ao RDS:

```javascript
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST,        // RDS Endpoint
  user: process.env.DB_USER,        // admin
  password: process.env.DB_PASSWORD, // Sua senha
  database: process.env.DB_NAME,    // nutrition
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
```

**Não precisa mudar nada no código!** Só atualizar o `.env`

---

## 🔍 Verificar Dados no RDS

```bash
# Conectar ao RDS
mysql -h nutrimath-db.xxxxx.us-east-1.rds.amazonaws.com \
      -u admin \
      -pNutriamath123! \
      nutrition

# Dentro do MySQL:
SELECT COUNT(*) FROM foods;
SELECT * FROM foods LIMIT 5;
EXIT;
```

---

## 💰 Custo

- **Free Tier**: Grátis por 12 meses (até 20GB)
- **Depois**: ~$15/mês para db.t3.micro

---

## 🆘 Troubleshooting

### "Can't connect to MySQL server"

Verifique:
1. RDS está "Available" (não "Creating")
2. Security Group permite porta 3306
3. Endpoint está correto no `.env`
4. Senha está correta

### "Access denied for user 'admin'"

Verifique:
1. Usuário é `admin` (não `root`)
2. Senha está correta
3. Sem espaços extras no `.env`

### "Unknown database 'nutrition'"

Execute:
```bash
npm run db:push
npm run seed
```

---

## 📋 Checklist Final

- [ ] RDS criado e "Available"
- [ ] Endpoint copiado
- [ ] Security Group configurado
- [ ] `.env` atualizado com RDS
- [ ] Conexão testada com `mysql -h ...`
- [ ] Tabelas criadas (`npm run db:push`)
- [ ] Dados populados (`npm run seed`)
- [ ] Servidor rodando (`npm start`)
- [ ] Website acessível (`http://SEU_IP:3000`)
- [ ] Alimentos aparecem no site ✅

---

## 🎯 Resumo de Mudanças no Código

**Arquivo**: `.env`

```diff
- DB_HOST=localhost
+ DB_HOST=nutrimath-db.xxxxx.us-east-1.rds.amazonaws.com

- DB_USER=Nutrimath
+ DB_USER=admin

- DB_PASSWORD=559090
+ DB_PASSWORD=Nutrimath123!
```

**Nenhuma outra mudança necessária!** O `server-final.mjs` já funciona com RDS.

---

## 🚀 Pronto!

Seu Nutrimath agora está usando AWS RDS! 🎉

Você pode:
- ✅ Escalar a aplicação
- ✅ Usar backups automáticos
- ✅ Acessar de qualquer lugar
- ✅ Usar Multi-AZ para alta disponibilidade

