# RentAPI Web 🏠

Aplicación web que muestra estadísticas y precios de alquiler en Cataluña mediante un mapa interactivo. Explora los precios por ciudad y barrio, consulta rankings y analiza el mercado inmobiliario catalán en tiempo real.

🌐 **[rentapi-web.vercel.app](https://rentapi-web.vercel.app/)**

---

## El proyecto RentAPI

```
Portales ──► rentapi-scrapper ──► PostgreSQL (Supabase) ◄──► rentapi (API en Render)
                    │                                            │        │
                    └──── "procesa las alertas" ────────────────►│        ├──► rentapi-web
                                                                 │        └──► rentapi-app
                                                                 └── Expo Push ──► móvil
```

| Repositorio | Función |
|---|---|
| [rentapi-scrapper](https://github.com/Pau-Balsach/rentapi-scrapper) 🔒 (privado) | Recoge los anuncios y los guarda en la base de datos |
| [rentapi](https://github.com/Pau-Balsach/rentapi) | API REST: estadísticas, anuncios, alertas y notificaciones |
| **rentapi-web** (este) | Web con mapa, comparador y ranking |
| [rentapi-app](https://github.com/Pau-Balsach/rentapi-app) | App Android de alertas de precio |

**Qué hace este repositorio:** es el escaparate público de los datos. Solo lee de la API, así que no modifica nada del resto del proyecto. Si la API está caída o el scraper deja de ejecutarse, la web se queda sin datos o con datos antiguos.

---

## Características

- 🗺️ **Mapa interactivo** con clustering por zoom: ciudades a vista general, barrios al acercarse
- 📊 **Ranking de precios** ordenable por precio medio mensual y €/m²
- 🎨 **Código de colores** por rangos de precio (verde → rojo)
- 📍 **Paneles de detalle** al hacer clic en cualquier marcador
- 💶 **Buscar por presupuesto**: en qué barrios hay pisos que puedes pagar, con filtro por barrio
- 🏷️ **Etiqueta de precio**: cuánto se aleja cada anuncio de la mediana de su barrio
- 🕒 **Historial del anuncio**: desde cuándo se ve y cómo ha cambiado su precio
- ⚡ **Carga progresiva** de datos para una experiencia fluida

---

## Stack Tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + Vite, React Router |
| Gráficos | Recharts |
| Mapa | Leaflet (react-leaflet) |
| Estilos | Tailwind CSS |
| Estado | Zustand |
| Despliegue | Vercel (Serverless Functions) |
| Backend | API REST (Render) |

---

## Estructura del Proyecto

```
rentapi-web/
├── api/            # Funciones serverless: proxy a la API que añade la clave
├── src/
│   ├── components/ # Map, Pages (comparar, evaluar, ranking, presupuesto), Panel e Historial
│   ├── data/       # Coordenadas de ciudades y barrios
│   ├── hooks/      # useStats, useGeo, usePisos, useBarrios
│   ├── store/      # Zustand
│   └── utils/
├── vercel.json
└── vite.config.js
```

La clave de la API (`RENTAPI_KEY`) vive en el servidor y nunca llega al navegador.

---

## Cómo funciona el mapa

- Al entrar se pide `/api/web/ciudades` una vez; lo comparten mapa, comparar, evaluar y ranking
- Los barrios (`/api/web/barrios`) y sus coordenadas se descargan solo cuando hacen falta

El nivel de zoom determina qué se muestra:
- **Zoom < 11** → Marcadores de ciudades
- **Zoom ≥ 11** → Marcadores de barrios

---

## Desarrollo Local

```bash
# Instalar dependencias
npm install

# Crea un fichero .env con tu clave: RENTAPI_KEY=tu_api_key

# Arrancar en modo desarrollo
npm run dev

# Build de producción
npm run build
```

---

## Despliegue

El proyecto está desplegado en **Vercel**. Cada push a `main` genera un despliegue automático.

Las funciones serverless en `/api` actúan como proxy hacia el backend en Render, evitando problemas de CORS.

---

Desarrollado por [Pau Balsach](https://github.com/Pau-Balsach)
