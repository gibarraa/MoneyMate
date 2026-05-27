# MoneyMate Backend

API REST de **MoneyMate** para autenticación, finanzas personales, reportes y analítica híbrida con PostgreSQL + MongoDB.

## Stack

- Node.js + TypeScript
- Express
- Prisma + PostgreSQL
- Mongoose + MongoDB
- JWT + bcrypt

## Variables de entorno

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/moneymate"
MONGO_URI="mongodb://localhost:27018/moneymate"
JWT_SECRET="moneymate_super_secret"
PORT=4000
CLIENT_URL="http://127.0.0.1:4173,http://localhost:4173,http://127.0.0.1:5173,http://localhost:5173"
```

## Instalación local

```bash
npm install --registry=https://registry.yarnpkg.com
npm run docker:db
npx prisma migrate dev --name init
npm run seed
npm run dev
```

## Usuario demo

- Email: `demo@moneymate.app`
- Password: `123456`

## Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Core

- `GET|POST /api/accounts`
- `PUT|DELETE /api/accounts/:id`
- `GET|POST /api/transactions`
- `GET|PUT|DELETE /api/transactions/:id`
- `GET|POST /api/budgets`
- `PUT|DELETE /api/budgets/:id`
- `GET|POST /api/goals`
- `PUT|DELETE /api/goals/:id`
- `PATCH /api/goals/:id/progress`
- `GET /api/dashboard`
- `GET /api/reports/monthly`
- `POST /api/reports/generate`

### Mongo / insights

- `GET|POST /api/recommendations`
- `POST /api/recommendations/refresh`
- `PATCH /api/recommendations/:id/read`
- `GET|POST /api/notifications`
- `POST /api/notifications/refresh`
- `PATCH /api/notifications/:id/read`
- `GET /api/activity-logs`
- `GET /api/spending-patterns`
- `POST /api/spending-patterns/generate`

## Datos cubiertos

- 8 tablas relacionales: users, accounts, categories, transactions, budgets, savings_goals, recurring_payments, reports
- 4 colecciones Mongo: activity_logs, ai_recommendations, notifications, spending_patterns

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run start:prod
npm run prisma:migrate
npm run prisma:deploy
npm run prisma:studio
npm run seed
npm run docker:db
npm run docker:down
```

## Deploy

El backend ya incluye:

- `Dockerfile`
- `railway.json`
- migraciones Prisma listas

Para Railway solo faltará autenticar la cuenta y definir variables:

- `DATABASE_URL`
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`
