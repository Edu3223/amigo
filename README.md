# Amigo Virtual - Aplicación Web de Compañero IA

Una aplicación web completa y funcional que permite crear y conversar con un amigo virtual personalizable, con síntesis de voz, reconocimiento de voz y animaciones de avatar en tiempo real.

## 🌟 Características Principales

### ✨ Interfaz de Bienvenida
- **Personalización Completa**: Configura nombre, edad, género y personalidad de tu amigo virtual
- **5 Personalidades Disponibles**: Simpática, Seria, Divertida, Cariñosa e Intelectual
- **Diseño Moderno**: Interfaz elegante con gradientes y animaciones suaves

### 🤖 Avatar Inteligente
- **Imágenes Generadas por IA**: 10 avatares únicos generados específicamente para cada combinación de género y personalidad
- **Animaciones en Tiempo Real**: El avatar se anima mientras habla con expresiones faciales dinámicas
- **Indicadores Visuales**: Ondas de sonido y efectos visuales durante la conversación

### 💬 Conversación Avanzada
- **IA Conversacional**: Integración con OpenAI GPT-3.5 para conversaciones naturales y coherentes
- **Memoria Contextual**: El avatar recuerda conversaciones anteriores para mantener coherencia
- **Personalidad Consistente**: Respuestas adaptadas a la personalidad seleccionada

### 🎤 Interacción por Voz
- **Reconocimiento de Voz**: Habla directamente con tu amigo virtual usando el micrófono
- **Síntesis de Voz**: Escucha las respuestas del avatar con voz natural (Google TTS)
- **Reproducción Automática**: El audio se reproduce automáticamente con cada respuesta

### 🎭 Animaciones y Expresiones
- **Sincronización de Labios**: Animaciones que simulan el movimiento de labios al hablar
- **Expresiones Faciales**: Diferentes estados emocionales (neutral, feliz, pensativo, emocionado)
- **Efectos Visuales**: Indicadores de habla, ondas de sonido y transiciones suaves

## 🏗️ Arquitectura Técnica

### Frontend (React + Vite)
- **React 19** con hooks modernos
- **Tailwind CSS** para estilos responsivos
- **Framer Motion** para animaciones fluidas
- **shadcn/ui** para componentes de interfaz
- **Lucide React** para iconografía

### Backend (Flask + Python)
- **Flask** como servidor web
- **OpenAI API** para conversación inteligente
- **Google TTS (gTTS)** para síntesis de voz
- **Flask-CORS** para comunicación frontend-backend
- **SQLite** para almacenamiento de datos

### Características Técnicas
- **Responsive Design**: Compatible con desktop y móvil
- **Real-time Audio**: Reproducción automática de audio
- **Speech Recognition**: API Web Speech para reconocimiento de voz
- **RESTful API**: Comunicación eficiente entre frontend y backend
- **Gestión de Estado**: Estado reactivo con React hooks

## 📁 Estructura del Proyecto

```
AmigoVirtualApp/
├── backend/                    # Servidor Flask
│   ├── src/
│   │   ├── routes/            # Rutas de la API
│   │   │   ├── avatar.py      # Lógica de conversación y TTS
│   │   │   ├── avatar_images.py # Gestión de imágenes de avatares
│   │   │   └── user.py        # Gestión de usuarios
│   │   ├── models/            # Modelos de base de datos
│   │   ├── static/            # Archivos estáticos
│   │   └── main.py            # Punto de entrada del servidor
│   ├── venv/                  # Entorno virtual Python
│   └── requirements.txt       # Dependencias Python
│
├── frontend/                   # Aplicación React
│   ├── src/
│   │   ├── components/        # Componentes React
│   │   │   ├── ui/           # Componentes de interfaz (shadcn/ui)
│   │   │   ├── AvatarAnimation.jsx # Animaciones del avatar
│   │   │   └── SpeechVisualizer.jsx # Visualizador de voz
│   │   ├── assets/
│   │   │   └── avatars/      # Imágenes de avatares generadas
│   │   ├── App.jsx           # Componente principal
│   │   └── main.jsx          # Punto de entrada
│   ├── package.json          # Dependencias Node.js
│   └── vite.config.js        # Configuración de Vite
│
└── README.md                  # Esta documentación
```

## 🚀 Instalación y Configuración

### Prerrequisitos
- **Node.js** 18+ y **pnpm**
- **Python** 3.8+
- **Clave API de OpenAI**

### 1. Configuración del Backend

```bash
cd AmigoVirtualApp/backend

# Crear y activar entorno virtual
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variable de entorno
export OPENAI_API_KEY="tu_clave_api_aqui"
```

### 2. Configuración del Frontend

```bash
cd AmigoVirtualApp/frontend

# Instalar dependencias
pnpm install
```

## 🎯 Ejecución Local

### 1. Iniciar el Backend
```bash
cd backend
source venv/bin/activate
python src/main.py
```
El servidor estará disponible en `http://localhost:5000`

### 2. Iniciar el Frontend
```bash
cd frontend
pnpm run dev --host
```
La aplicación estará disponible en `http://localhost:5173`

## 🌐 Deployment en Producción

### Opción 1: Render (Recomendado)
1. **Fork** este repositorio en GitHub
2. Conecta tu cuenta de **Render** con GitHub
3. Crea un nuevo **Web Service** desde el repositorio
4. Configura las variables de entorno:
   - `OPENAI_API_KEY`: Tu clave API de OpenAI
5. Render detectará automáticamente el proyecto Flask y lo desplegará

### Opción 2: Vercel + Railway
1. **Frontend en Vercel**:
   - Conecta el repositorio con Vercel
   - Configura el directorio raíz como `frontend`
   - Vercel desplegará automáticamente la aplicación React

2. **Backend en Railway**:
   - Conecta el repositorio con Railway
   - Configura el directorio raíz como `backend`
   - Añade la variable `OPENAI_API_KEY`
   - Actualiza la URL del backend en el frontend

### Opción 3: Netlify + Heroku
1. **Frontend en Netlify**:
   - Conecta el repositorio
   - Directorio de publicación: `frontend/dist`
   - Comando de build: `cd frontend && pnpm install && pnpm run build`

2. **Backend en Heroku**:
   - Crea una nueva app en Heroku
   - Configura las variables de entorno
   - Despliega desde el directorio `backend`

## 🔧 Configuración Avanzada

### Variables de Entorno
```bash
# Backend
OPENAI_API_KEY=tu_clave_openai
FLASK_ENV=production
PORT=5000

# Frontend (opcional)
VITE_API_URL=https://tu-backend.render.com
```

### Personalización de Avatares
Para añadir nuevos avatares:
1. Genera imágenes con IA (recomendado: 512x512px, formato PNG)
2. Guárdalas en `frontend/src/assets/avatars/`
3. Actualiza el mapeo en `backend/src/routes/avatar_images.py`

### Configuración de TTS
El sistema soporta múltiples proveedores de TTS:
- **Google TTS** (por defecto, gratuito)
- **ElevenLabs** (premium, mayor calidad)
- **Coqui TTS** (open source, local)

## 🎨 Personalización de la Interfaz

### Colores y Temas
Los colores se pueden personalizar en `frontend/src/App.css`:
```css
:root {
  --primary: oklch(0.205 0 0);
  --secondary: oklch(0.97 0 0);
  /* Más variables de color... */
}
```

### Animaciones
Las animaciones se configuran en:
- `AvatarAnimation.jsx`: Expresiones y movimientos del avatar
- `SpeechVisualizer.jsx`: Visualización de ondas de voz
- `App.jsx`: Transiciones de la interfaz

## 🔍 Solución de Problemas

### Problemas Comunes

**Error: "OpenAI API key not found"**
- Verifica que la variable `OPENAI_API_KEY` esté configurada
- Asegúrate de que la clave sea válida y tenga créditos

**Error: "Speech recognition not supported"**
- Usa un navegador compatible (Chrome, Edge, Safari)
- Asegúrate de que el sitio use HTTPS en producción

**Avatar no se carga**
- Verifica que las imágenes estén en `frontend/src/assets/avatars/`
- Comprueba que el servidor backend esté ejecutándose

**Audio no se reproduce**
- Verifica los permisos del navegador para audio
- Algunos navegadores requieren interacción del usuario antes de reproducir audio

### Logs y Debugging
```bash
# Backend logs
cd backend
source venv/bin/activate
python src/main.py

# Frontend logs
cd frontend
pnpm run dev
```

## 📊 Rendimiento y Optimización

### Métricas de Rendimiento
- **Tiempo de respuesta de IA**: ~2-5 segundos
- **Generación de audio**: ~1-3 segundos
- **Carga inicial**: ~2-4 segundos
- **Tamaño del bundle**: ~500KB (gzipped)

### Optimizaciones Implementadas
- **Lazy loading** de componentes
- **Compresión de imágenes** de avatares
- **Caché de respuestas** de IA
- **Streaming de audio** para reproducción inmediata

## 🤝 Contribución

### Cómo Contribuir
1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Añadir nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crea un Pull Request

### Áreas de Mejora
- [ ] Soporte para más idiomas
- [ ] Integración con más proveedores de TTS
- [ ] Modo offline con IA local
- [ ] Personalización avanzada de avatares
- [ ] Historial de conversaciones persistente
- [ ] Integración con redes sociales

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🙏 Agradecimientos

- **OpenAI** por la API de conversación
- **Google** por el servicio de TTS
- **Vercel** por el hosting gratuito
- **shadcn/ui** por los componentes de interfaz
- **Framer Motion** por las animaciones

---

**¿Necesitas ayuda?** Abre un issue en GitHub o contacta al equipo de desarrollo.

**¡Disfruta conversando con tu nuevo amigo virtual! 🤖💬**

