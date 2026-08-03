# Achievement Notifications — Millennium Plugin

Un plugin personalizado para **Steam Client** (desarrollado sobre el framework [Millennium](https://steambrew.app)) diseñado para reemplazar las notificaciones predeterminadas de logros de Steam por notificaciones emergentes totalmente animadas, dinámicas y personalizadas con fondo SVG.

---

## 🌟 Características

- **Diseño Vectorial Fiel**: Utiliza fondos SVG personalizados (`fondo-notificacion-4s.svg` y `fondo-notificacion-expandida.svg`).
- **Animación en 2 Fases**:
  - **Estado Compacto (0s - 4s)**: Muestra el icono oficial del logro encajado en el SVG, el título y el nombre del logro.
  - **Estado Expandido (+4s)**: Transición fluida CSS (`cubic-bezier`) expandiendo la altura para revelar la descripción del logro, rareza (*Muy Raro*, *Raro*, *Común*) y porcentaje global de jugadores.
- **Iconos Oficiales de Steam**: Renderizado del icono oficial de cada logro directo de la comunidad de Steam.
- **Frontend Moderno**: Construido en TypeScript + React 19 desacoplado.

---

## 📁 Estructura del Proyecto

```text
achievement-notifications/
├── backend/
│   └── main.lua                      # Backend Lua de Millennium
├── frontend/
│   ├── assets/                       # SVG originales de fondo
│   ├── AchievementNotification.tsx   # Componente visual animado React
│   ├── steamService.ts                # Servicio de escucha y metadatos de Steam
│   └── index.tsx                     # Punto de entrada frontend de Millennium
├── plugin.json                       # Configuración y esquema del plugin
├── package.json                      # Dependencias (Bun/TTC)
└── tsconfig.json                     # Configuración TypeScript
```

---

## 🛠️ Requisitos Previos

- **[Steam Client](https://store.steampowered.com)**
- **[Millennium](https://steambrew.app)** instalado en Steam.
- **[Bun](https://bun.sh)** (recomendado) o Node.js para compilar.

---

## 🚀 Instalación y Compilación

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/tu-usuario/achievement-notifications.git
   cd achievement-notifications
   ```

2. **Instalar dependencias:**
   ```bash
   bun install
   ```

3. **Compilar el proyecto:**
   ```bash
   bun run build
   ```

4. **Vincular a Millennium:**
   Crea un enlace simbólico de la carpeta del proyecto dentro del directorio de plugins de Millennium:
   - **Ruta de plugins:** `Steam/millennium/plugins/achievement-notifications`

5. Reinicia o recarga Steam desde la interfaz de Millennium.

---

## 📄 Licencia

MIT License. Desarrollado para la comunidad de modding de Steam Client.
