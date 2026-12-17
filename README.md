# 4-react-app

Frontend en React con TypeScript para la API de clientes y usuarios del curso de Quarkus. Se desarrolla con Claude Code y dos skills: una define cómo se escribe el código y la otra revisa la interfaz.

> **Estado:** el proyecto todavía no tiene código de la aplicación. Por ahora contiene los skills y la documentación.

## Qué hará la aplicación

La API ya ofrece estas funciones, que son el alcance previsto del frontend:

| Pantalla | Funciones | Rol |
|---|---|---|
| Acceso | Registro, inicio y cierre de sesión | público |
| Clientes | Lista con paginación, orden y filtros | `user`, `admin` |
| Clientes | Crear, editar y eliminar | `admin` |
| Usuarios | Lista, crear, editar y eliminar | `admin` |

## Stack previsto

Lo define el skill `react-rules`:

| Herramienta | Uso |
|---|---|
| React 19.3.1 o superior, con TypeScript | Interfaz |
| Vite | Desarrollo y compilación |
| React Query | Datos de la API |
| Zustand | Estado global del cliente |
| React Hook Form y Zod | Formularios y validación |

## Estructura actual

```
4-react-app/
├── .agents/skills/
│   └── web-design-guidelines/   archivos del skill de Vercel
├── .claude/skills/
│   ├── react-rules/
│   │   ├── SKILL.md             reglas para el código React
│   │   └── evals/               casos de prueba del skill
│   └── web-design-guidelines    enlace a .agents/skills/
├── CLAUDE.md                    instrucciones para Claude Code
├── README.md
└── skills-lock.json             versión instalada del skill de Vercel
```

Al generar la aplicación se agregará `src/`, con `components/`, `pages/`, `hooks/`, `stores/`, `schemas/` y `services/`.

## Skills

| Skill | Para qué sirve | Ejemplo de petición |
|---|---|---|
| `react-rules` | Genera el proyecto y define las reglas de componentes, hooks, estado, formularios y consumo de la API | «Crea la pantalla de clientes» |
| `web-design-guidelines` | Revisa la interfaz contra las [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) de Vercel | «Revisa la accesibilidad del formulario» |

Claude Code los usa según la petición. También se pueden invocar por su nombre: `/react-rules` o `/web-design-guidelines`.

## Cómo empezar

Necesitas [Claude Code](https://claude.com/claude-code), Node.js con npm y la API en marcha.

1. Inicia la API siguiendo el README de [`curso-quarkus-api`](https://github.com/IA-Engineering-Chapter/quarkus-crea-apis-con-claude-code-y-agentes-ia-2-quarkus-arc/tree/Clase4QuarkusExample2/curso-quarkus-api), en la rama `Clase4QuarkusExample2` del repositorio del backend. En local queda en http://localhost:8080.
2. Abre Claude Code en la raíz de este repositorio y pide la aplicación, por ejemplo: «Genera el proyecto React con la pantalla de inicio de sesión».

Cuando el proyecto esté generado, estos serán los comandos habituales:

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Inicia la app en http://localhost:5173 |
| `npm run lint` | Revisa el código |
| `npm run build` | Comprueba los tipos y compila |
