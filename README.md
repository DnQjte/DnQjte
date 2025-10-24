# 🏗️ Construction Cost Estimator

Una aplicación web profesional de estimación de costos y gestión colaborativa para proyectos de construcción que integra takeoff digital de planos, colaboración en tiempo real y gestión documental completa.

## ✨ Características Principales

### 📐 Módulo de Estimación Digital
- **Importación de Planos**: Soporte para PDF, DWG e imágenes estándar
- **Herramientas de Medición**:
  - Áreas y perímetros
  - Medición lineal (tuberías, cables, molduras)
  - Contador de elementos (ventanas, puertas, fixtures)
  - Cálculo de volúmenes
- **Motor de Cálculo**:
  - Cantidades de materiales automatizadas
  - Costos totales con breakdown por categoría
  - Biblioteca de assemblies de materiales
  - Exportación a Excel/CSV

### 👥 Módulo de Colaboración en Tiempo Real
- **Sesiones de Revisión**: Múltiples usuarios simultáneos
- **Sistema de Markup**: Anotaciones y comentarios geolocalizados
- **Chat Contextual**: Por sección/elemento
- **Control de Versiones**: Historial completo de cambios
- **Flujo de Aprobación**: Draft → Under Review → Approved/Rejected
- **Firmas Digitales**: Para GMPs y contratos

### 📁 Módulo de Gestión Documental
- **Estructura de Proyectos**: Carpetas estandarizadas
- **Tracking de Órdenes de Cambio**: Lifecycle completo
- **Búsqueda Avanzada**: Por proyecto, fecha, tipo, responsable
- **Referencias Cruzadas**: Entre estimaciones iterativas

## 🛠️ Stack Tecnológico

### Frontend
- **React 18** con TypeScript
- **Tailwind CSS** para diseño responsive
- **Fabric.js** para renderizado y medición de planos
- **Socket.io** para colaboración en tiempo real
- **Zustand** para gestión de estado
- **React Hook Form + Zod** para formularios y validación

### Backend
- **Node.js** con Express y TypeScript
- **PostgreSQL** para datos estructurados
- **Socket.IO** para WebSocket real-time
- **JWT** para autenticación
- **bcryptjs** para encriptación de contraseñas

## 📋 Prerequisitos

- Node.js 18+ y npm
- PostgreSQL 14+
- Git

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd construction-cost-estimator
```

### 2. Instalar dependencias

```bash
# Instalar dependencias raíz
npm install

# Instalar dependencias de frontend y backend
npm run install:all
```

### 3. Configurar variables de entorno

**Backend** (`backend/.env`):
```bash
cp backend/.env.example backend/.env
```

Editar `backend/.env`:
```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=construction_estimator
DB_USER=postgres
DB_PASSWORD=tu_contraseña
JWT_SECRET=tu_secreto_super_seguro
CORS_ORIGIN=http://localhost:3000
```

**Frontend** (`frontend/.env`):
```bash
cp frontend/.env.example frontend/.env
```

Contenido:
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

### 4. Configurar base de datos PostgreSQL

```bash
# Acceder a PostgreSQL
psql -U postgres

# Crear base de datos
CREATE DATABASE construction_estimator;

# Salir
\q

# Ejecutar migraciones
psql -U postgres -d construction_estimator -f database/migrations/001_init.sql
```

### 5. Iniciar la aplicación

**Opción 1: Modo desarrollo (ambos servidores simultáneamente)**
```bash
npm run dev
```

**Opción 2: Iniciar servidores por separado**
```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

La aplicación estará disponible en:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## 👤 Credenciales de Demo

```
Email: demo@estimapro.com
Contraseña: demo123
```

## 📁 Estructura del Proyecto

```
construction-cost-estimator/
├── frontend/                 # Aplicación React
│   ├── src/
│   │   ├── components/      # Componentes reutilizables
│   │   │   ├── common/      # Botones, Cards, Inputs, etc.
│   │   │   ├── layout/      # Layout principal
│   │   │   ├── estimation/  # Viewer de planos y medición
│   │   │   ├── collaboration/ # Componentes de colaboración
│   │   │   └── dashboard/   # Componentes del dashboard
│   │   ├── pages/           # Páginas principales
│   │   ├── services/        # API services y Socket.IO
│   │   ├── contexts/        # React Context (Auth, etc.)
│   │   ├── hooks/           # Custom hooks
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Utilidades
│   └── package.json
│
├── backend/                 # API Node.js
│   ├── src/
│   │   ├── config/          # Configuración de DB
│   │   ├── controllers/     # Controladores
│   │   ├── middleware/      # Auth, error handling
│   │   ├── models/          # Modelos de datos
│   │   ├── routes/          # Rutas API
│   │   ├── services/        # Lógica de negocio
│   │   └── index.ts         # Punto de entrada
│   └── package.json
│
├── database/                # Migraciones SQL
│   └── migrations/
│       └── 001_init.sql     # Schema inicial
│
└── package.json             # Scripts principales
```

## 🔧 Scripts Disponibles

### Scripts Raíz
```bash
npm run install:all   # Instalar todas las dependencias
npm run dev          # Iniciar frontend y backend
npm run dev:frontend # Iniciar solo frontend
npm run dev:backend  # Iniciar solo backend
npm run build        # Build de producción
npm run lint         # Linter
```

### Frontend
```bash
cd frontend
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npm run preview      # Preview del build
npm run lint         # ESLint
```

### Backend
```bash
cd backend
npm run dev          # Servidor con nodemon
npm run build        # Compilar TypeScript
npm start            # Iniciar producción
npm run lint         # ESLint
```

## 🎯 Funcionalidades Implementadas (MVP - Fase 1)

- ✅ Sistema de autenticación (registro/login/JWT)
- ✅ Dashboard con estadísticas
- ✅ Gestión de proyectos (CRUD completo)
- ✅ Visualizador de planos con Canvas
- ✅ Herramientas de medición básicas (área, lineal, contador)
- ✅ Interfaz profesional con Tailwind CSS
- ✅ Componentes reutilizables (Button, Card, Input, Modal, Badge)
- ✅ Base de datos PostgreSQL con schema completo
- ✅ WebSocket configurado para colaboración real-time
- ✅ API REST con TypeScript
- ✅ Manejo de errores y validaciones

## 🚧 Próximas Fases

### Fase 2: Colaboración (2 meses)
- [ ] Sincronización real-time de markups
- [ ] Sistema de aprobaciones y firmas digitales
- [ ] Exportación avanzada a Excel
- [ ] Biblioteca de assemblies
- [ ] Motor de cálculo de costos

### Fase 3: Enterprise (3 meses)
- [ ] Integración con Procore/Autodesk
- [ ] Reportes avanzados y analytics
- [ ] Mobile app (React Native)
- [ ] Procesamiento avanzado de PDFs
- [ ] OCR para planos escaneados

## 📊 Arquitectura

```
┌─────────────┐      WebSocket      ┌─────────────┐
│   Frontend  │ ←──────────────────→ │   Backend   │
│  (React TS) │      HTTP/REST      │ (Node + TS) │
└─────────────┘                      └─────────────┘
       │                                    │
       │                                    │
       ▼                                    ▼
┌─────────────┐                      ┌─────────────┐
│  Fabric.js  │                      │ PostgreSQL  │
│   Canvas    │                      │  Database   │
└─────────────┘                      └─────────────┘
```

## 🔐 Seguridad

- Contraseñas hasheadas con bcrypt
- Autenticación JWT
- Middleware de validación
- CORS configurado
- Helmet.js para headers de seguridad
- Rate limiting (próxima fase)

## 🧪 Testing

```bash
# Testing (próxima fase)
npm run test          # Ejecutar tests
npm run test:coverage # Coverage report
```

## 📝 Notas de Desarrollo

### Variables de Entorno
Asegúrate de:
1. Copiar `.env.example` a `.env` en frontend y backend
2. Actualizar credenciales de PostgreSQL
3. Cambiar `JWT_SECRET` en producción

### Base de Datos
- El schema incluye usuario demo
- Password demo: `demo123`
- Ejecutar migraciones antes del primer uso

### Puertos
- Frontend: 3000
- Backend: 5000
- PostgreSQL: 5432

## 🤝 Contribución

1. Fork el proyecto
2. Crear branch de feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

MIT License - ver archivo LICENSE para detalles

## 👨‍💻 Soporte

Para reportar bugs o solicitar features:
- Crear un issue en GitHub
- Email: support@estimapro.com

---

**Desarrollado con ❤️ para la industria de la construcción**
