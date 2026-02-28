# EcoTox Monitor 🌍💨

**EcoTox Monitor** es una plataforma avanzada de monitoreo ambiental diseñada para visualizar, analizar y predecir niveles de toxicidad en el aire y calidad ambiental en tiempo real. Utiliza tecnologías geoespaciales e Inteligencia Artificial para proporcionar información crítica a ciudadanos y autoridades.

## 🚀 Características Principales

- **Mapa Interactivo**: Visualización en tiempo real de niveles de AQI (Índice de Calidad del Aire) y toxicidad mediante capas de calor y marcadores geolocalizados.
- **Análisis Predictivo con IA**: Integración con Google Gemini para generar pronósticos y recomendaciones basadas en tendencias históricas.
- **Reportes por Provincia**: Desglose detallado de la situación ambiental por regiones, permitiendo filtrar por periodos diarios, semanales o mensuales.
- **Sistema de Alertas**: Notificaciones inmediatas sobre zonas en estado crítico o moderado.
- **Red de Centros Médicos**: Localización de centros de salud cercanos a zonas de alta toxicidad para una respuesta rápida.
- **Asistente Virtual (Chat IA)**: Chatbot inteligente para resolver dudas sobre salud ambiental y protocolos de seguridad.

## 🛠️ Stack Tecnológico

- **Frontend**: React 18 + TypeScript
- **Estilos**: Tailwind CSS (Diseño moderno y responsivo)
- **Mapas**: Leaflet + React-Leaflet
- **Animaciones**: Framer Motion
- **Iconos**: Lucide React
- **IA**: Google Generative AI (Gemini SDK)
- **Visualización**: Recharts / D3 (para gráficas de tendencias)

## 📂 Estructura del Proyecto

El proyecto sigue una arquitectura modular para facilitar su mantenimiento:

- `src/components/`: Componentes de la interfaz de usuario (Mapa, Reportes, Chat, etc.).
- `src/services/`: Lógica de integración con APIs externas (Gemini API).
- `src/lib/`: Utilidades compartidas y configuraciones de librerías.
- `src/types.ts`: Definiciones de interfaces y enums de TypeScript para asegurar la integridad de los datos.
- `src/constants.ts`: Datos mockeados y configuraciones estáticas del sistema.

## ⚙️ Instalación y Configuración

Sigue estos pasos para ejecutar el proyecto localmente:

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd ecotox-monitor
```

### 2. Instalar dependencias
Asegúrate de tener Node.js instalado (v18 o superior recomendado).
```bash
npm install
```

### 3. Configurar variables de entorno
Crea un archivo `.env` en la raíz del proyecto y añade tu clave de API de Gemini:
```env
GEMINI_API_KEY=tu_api_key_aqui
```

### 4. Ejecutar en modo desarrollo
```bash
npm run dev
```
La aplicación estará disponible en `http://localhost:3000`.

## 📈 Flujo de Trabajo (Paso a Paso)

1. **Monitoreo**: El usuario accede al mapa para identificar zonas calientes.
2. **Consulta**: Se revisan los reportes detallados de una provincia específica para ver el historial.
3. **Predicción**: Se utiliza la pestaña de Análisis para que la IA procese los datos y devuelva una recomendación de salud.
4. **Acción**: En caso de niveles críticos, el sistema sugiere los centros médicos más cercanos y las medidas de precaución a través del chat.

---

Desarrollado con enfoque en la salud pública y la sostenibilidad ambiental. 🌿
