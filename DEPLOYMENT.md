# 🚀 Guía de Deployment - Amigo Virtual

Esta guía te ayudará a desplegar tu aplicación Amigo Virtual en diferentes plataformas de hosting gratuito.

## 📋 Preparación Previa

### 1. Configuración de Variables de Entorno
Antes de desplegar, asegúrate de tener:
- **Clave API de OpenAI**: Regístrate en [OpenAI](https://platform.openai.com/) y obtén tu API key
- **Repositorio en GitHub**: Sube tu código a un repositorio público o privado

### 2. Estructura de Archivos Necesarios
Verifica que tengas estos archivos en tu proyecto:
```
AmigoVirtualApp/
├── backend/
│   ├── requirements.txt
│   ├── src/main.py
│   └── Procfile (para Heroku)
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── dist/ (generado con build)
└── README.md
```

## 🌐 Opción 1: Render (Recomendado para Full-Stack)

### Ventajas
- ✅ Hosting gratuito para aplicaciones full-stack
- ✅ Detección automática de Flask
- ✅ SSL gratuito
- ✅ Fácil configuración

### Pasos de Deployment

#### 1. Preparar el Proyecto
```bash
# Crear archivo de configuración para Render
echo "python-3.11.0" > backend/runtime.txt

# Crear script de inicio
cat > backend/start.sh << 'EOF'
#!/bin/bash
cd backend
pip install -r requirements.txt
python src/main.py
EOF
chmod +x backend/start.sh
```

#### 2. Configurar en Render
1. Ve a [Render.com](https://render.com) y crea una cuenta
2. Conecta tu repositorio de GitHub
3. Crea un nuevo **Web Service**
4. Configura:
   - **Environment**: Python 3
   - **Build Command**: `cd backend && pip install -r requirements.txt`
   - **Start Command**: `cd backend && python src/main.py`
   - **Port**: 5000

#### 3. Variables de Entorno
En la sección Environment de Render, añade:
```
OPENAI_API_KEY=tu_clave_api_aqui
FLASK_ENV=production
PORT=5000
```

#### 4. Configurar Frontend
```bash
# Actualizar vite.config.js para producción
cat > frontend/vite.config.js << 'EOF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: '../backend/src/static',
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
EOF

# Construir el frontend
cd frontend
pnpm install
pnpm run build
```

## 🔷 Opción 2: Vercel + Railway

### Frontend en Vercel

#### 1. Preparar el Frontend
```bash
cd frontend

# Crear vercel.json
cat > vercel.json << 'EOF'
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "https://tu-backend-railway.up.railway.app/api/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
EOF

# Actualizar package.json
npm pkg set scripts.build="vite build"
npm pkg set scripts.vercel-build="vite build"
```

#### 2. Desplegar en Vercel
1. Ve a [Vercel.com](https://vercel.com)
2. Importa tu repositorio
3. Configura:
   - **Framework Preset**: Vite
   - **Root Directory**: frontend
   - **Build Command**: `pnpm run build`
   - **Output Directory**: dist

### Backend en Railway

#### 1. Preparar el Backend
```bash
cd backend

# Crear railway.json
cat > railway.json << 'EOF'
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "python src/main.py",
    "healthcheckPath": "/api/available-avatars"
  }
}
EOF
```

#### 2. Desplegar en Railway
1. Ve a [Railway.app](https://railway.app)
2. Conecta tu repositorio
3. Configura variables de entorno:
   - `OPENAI_API_KEY`
   - `PORT=5000`

## 🟢 Opción 3: Netlify + Heroku

### Frontend en Netlify

#### 1. Configurar Netlify
```bash
cd frontend

# Crear netlify.toml
cat > netlify.toml << 'EOF'
[build]
  base = "frontend"
  publish = "dist"
  command = "pnpm install && pnpm run build"

[[redirects]]
  from = "/api/*"
  to = "https://tu-app-heroku.herokuapp.com/api/:splat"
  status = 200
  force = true

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
EOF
```

#### 2. Desplegar en Netlify
1. Ve a [Netlify.com](https://netlify.com)
2. Arrastra la carpeta `frontend/dist` o conecta GitHub
3. Configura build settings si usas GitHub

### Backend en Heroku

#### 1. Preparar para Heroku
```bash
cd backend

# Crear Procfile
echo "web: python src/main.py" > Procfile

# Crear runtime.txt
echo "python-3.11.0" > runtime.txt

# Actualizar requirements.txt
pip freeze > requirements.txt
```

#### 2. Desplegar en Heroku
```bash
# Instalar Heroku CLI
# Crear app
heroku create tu-app-amigo-virtual

# Configurar variables
heroku config:set OPENAI_API_KEY=tu_clave_api

# Desplegar
git subtree push --prefix=backend heroku main
```

## 🐳 Opción 4: Docker (Avanzado)

### Dockerfile para Backend
```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY src/ ./src/
EXPOSE 5000

CMD ["python", "src/main.py"]
```

### Dockerfile para Frontend
```dockerfile
# frontend/Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=0 /app/dist /usr/share/nginx/html
EXPOSE 80
```

### Docker Compose
```yaml
# docker-compose.yml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
  
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
```

## 🔧 Configuración Post-Deployment

### 1. Verificar el Deployment
```bash
# Probar la API
curl https://tu-app.render.com/api/available-avatars

# Probar el frontend
curl https://tu-app.render.com
```

### 2. Configurar Dominio Personalizado (Opcional)
- **Render**: Ve a Settings > Custom Domains
- **Vercel**: Ve a Project Settings > Domains
- **Netlify**: Ve a Site Settings > Domain Management

### 3. Configurar HTTPS
Todas las plataformas mencionadas proporcionan HTTPS automático.

## 🚨 Solución de Problemas

### Errores Comunes

#### "Build Failed"
```bash
# Verificar dependencias
cd frontend && pnpm install
cd backend && pip install -r requirements.txt

# Verificar sintaxis
npm run build
python -m py_compile src/main.py
```

#### "API Key Error"
- Verifica que `OPENAI_API_KEY` esté configurada
- Asegúrate de que la clave tenga créditos disponibles

#### "CORS Error"
```python
# En backend/src/main.py, asegúrate de tener:
from flask_cors import CORS
CORS(app, origins=["https://tu-frontend.vercel.app"])
```

#### "Static Files Not Found"
```python
# Verificar configuración en main.py
app = Flask(__name__, static_folder='static')
```

### Logs de Debugging
```bash
# Render
render logs --service tu-servicio

# Heroku
heroku logs --tail

# Vercel
vercel logs

# Railway
railway logs
```

## 📊 Monitoreo y Mantenimiento

### 1. Métricas a Monitorear
- Tiempo de respuesta de la API
- Uso de créditos de OpenAI
- Errores 4xx/5xx
- Tiempo de carga del frontend

### 2. Actualizaciones
```bash
# Actualizar dependencias
cd frontend && pnpm update
cd backend && pip install --upgrade -r requirements.txt

# Rebuild y redeploy
git add .
git commit -m "Update dependencies"
git push origin main
```

### 3. Backup
- Exportar configuraciones de variables de entorno
- Hacer backup del código en múltiples repositorios
- Documentar cambios en CHANGELOG.md

## 💡 Consejos de Optimización

### 1. Performance
```javascript
// Lazy loading de componentes
const AvatarAnimation = lazy(() => import('./components/AvatarAnimation'))

// Compresión de imágenes
// Usar WebP para avatares
// Implementar caché de respuestas
```

### 2. SEO
```html
<!-- En index.html -->
<meta name="description" content="Amigo Virtual - Tu compañero de conversación IA">
<meta property="og:title" content="Amigo Virtual">
<meta property="og:description" content="Conversa con tu amigo virtual personalizado">
```

### 3. Analytics
```javascript
// Google Analytics
gtag('config', 'GA_MEASUREMENT_ID')

// Eventos personalizados
gtag('event', 'avatar_created', {
  'personality': personality,
  'gender': gender
})
```

## 🎯 Checklist de Deployment

- [ ] ✅ Código subido a GitHub
- [ ] ✅ Variables de entorno configuradas
- [ ] ✅ Frontend construido correctamente
- [ ] ✅ Backend funcionando localmente
- [ ] ✅ Dependencias actualizadas
- [ ] ✅ CORS configurado
- [ ] ✅ Dominio configurado (opcional)
- [ ] ✅ HTTPS habilitado
- [ ] ✅ Monitoreo configurado
- [ ] ✅ Documentación actualizada

---

**¡Tu aplicación Amigo Virtual está lista para el mundo! 🌍🤖**

¿Problemas con el deployment? Abre un issue en GitHub con los logs de error.

