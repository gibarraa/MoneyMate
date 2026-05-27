# MoneyMate Frontend

Frontend premium de **MoneyMate**, una app web para registrar ingresos y egresos, visualizar balance, administrar presupuestos, seguir metas de ahorro y generar reportes financieros.

## Stack

- React + TypeScript + Vite
- TailwindCSS
- React Router DOM
- Axios
- Recharts
- Lucide React

Nota: el frontend ya está conectado a la API real por `VITE_API_URL`, pero mantiene fallback local para seguir funcionando si el backend no está disponible.

## Funcionalidades implementadas

- Login y register con sesión persistida en `localStorage`
- Rutas públicas y privadas
- Layout premium con sidebar, header y responsive móvil
- Dashboard con métricas clave, gráficas y recomendación destacada
- CRUD visual de movimientos con filtros por tipo, categoría, búsqueda y fecha
- Presupuestos con porcentaje usado y alertas por nivel
- Metas de ahorro con progreso y fecha límite
- Reportes mensuales con descarga de resumen
- Settings con perfil, datos técnicos y cierre de sesión
- Toasts, empty states, estados de carga y confirmación antes de eliminar

## Usuario demo

Con backend levantado, el demo compartido es:

- Email: `demo@moneymate.app`
- Password: `123456`

## Variables de entorno

Crea tu archivo `.env` a partir de este valor:

```env
VITE_API_URL=http://localhost:4000/api
```

## Instalación

```bash
npm install
npm run dev
```

Para producción:

```bash
npm run build
npm run preview
```

## Estructura principal

```txt
src/
├── components/
│   ├── cards/
│   ├── charts/
│   ├── forms/
│   ├── layout/
│   └── ui/
├── context/
├── hooks/
├── layouts/
├── pages/
│   ├── auth/
│   ├── dashboard/
│   ├── transactions/
│   ├── budgets/
│   ├── goals/
│   ├── reports/
│   └── settings/
├── routes/
├── services/
├── types/
└── utils/
```

## Rutas

- `/login`
- `/register`
- `/dashboard`
- `/transactions`
- `/budgets`
- `/goals`
- `/reports`
- `/settings`

## Arquitectura frontend

- `context/AuthContext.tsx`: sesión, token y auth
- `context/FinanceContext.tsx`: estado financiero global y CRUD visual
- `services/api.ts`: base para conexión con API
- `services/authService.ts`: login, register y lectura de usuario
- `services/financeService.ts`: snapshot financiero, cálculos y fallback local
- `routes/AppRoutes.tsx`: control de rutas públicas y privadas

## Deploy

El proyecto incluye `vercel.json` para soportar rutas SPA en Vercel.
Solo falta definir `VITE_API_URL` con la URL pública del backend.

También quedó listo para Railway con:

- `Dockerfile`
- `railway.json`
- `API_URL` como variable de entorno en runtime

## Backend conectado

Este frontend ya consume una API compatible en:

- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/me`
- `/transactions`
- `/budgets`
- `/goals`
- `/reports`

## Rama de trabajo

- `frontend-premium`
