# 4-react-app

Frontend en React con TypeScript para la API de clientes y usuarios del curso de Quarkus.

**Estado:** aún no hay código de la aplicación ni `package.json`. El primer paso es generar el proyecto en la raíz con `react-rules`. Actualiza esta línea y la estructura cuando exista `src/`.

## Estructura

- `.claude/skills/react-rules/`: skill propio. `evals/` contiene sus casos de prueba; los proyectos de `evals/*/files/` son datos de prueba (`tienda-app` tiene errores a propósito): no los corrijas ni los tomes como código de la app.
- `.agents/skills/web-design-guidelines/`: skill de Vercel, enlazado desde `.claude/skills/`. Es de terceros: no lo edites. `skills-lock.json` registra su versión.
- `src/` (pendiente): la organización de carpetas está en la sección 2 de `react-rules`.

## API

Backend: [`curso-quarkus-api`](https://github.com/IA-Engineering-Chapter/quarkus-crea-apis-con-claude-code-y-agentes-ia-2-quarkus-arc/tree/Clase4QuarkusExample2/curso-quarkus-api) (rama `Clase4QuarkusExample2`), en local en `http://localhost:8080`. Su README es la referencia de endpoints, campos y errores: consúltalo antes de escribir esquemas o servicios.

- **Recursos**: `/api/auth`, `/api/customers` y `/api/users`.
- **Sin CORS**: la API no lo configura. Llama a rutas relativas (`/api/...`) y redirige `/api` a `http://localhost:8080` con `server.proxy` en `vite.config.ts`.
- **Sesión**: el JWT va en una cookie `HttpOnly`, que JavaScript no puede leer. No guardes tokens; obtén el usuario con `GET /api/auth/me`, que responde 204 si no hay sesión.
- **CSRF**: pide `GET /api/auth/csrf` y repite el valor de la cookie `csrf-token` en la cabecera `X-CSRF-TOKEN` en cada `POST`, `PUT` y `DELETE`, incluidos login y registro.
- **Roles**: `user` solo consulta clientes; `admin` gestiona clientes y usuarios.
- **Listas**: `GET /api/customers` y `GET /api/users` devuelven páginas `{ content, page, size, totalElements, totalPages }`, con `page` desde 0.
- **Errores**: JSON con `status` y `message`; en los de validación, `errors` trae los mensajes de cada campo.

## Available skills

- `react-rules` (`.claude/skills/react-rules/SKILL.md`): genera proyectos React con TypeScript y define las reglas para componentes, hooks, estado, formularios y consumo de APIs.
- `web-design-guidelines` (`.claude/skills/web-design-guidelines/SKILL.md`): revisa el código de UI contra las Web Interface Guidelines de Vercel (accesibilidad, diseño y UX) e informa los hallazgos en formato `archivo:línea`.

## Skill trigger rules

Usa `react-rules` antes de escribir código cuando el usuario pida:

- crear una aplicación o un componente React;
- agregar o modificar componentes, hooks, estado, formularios o lógica de UI en React.

Usa `web-design-guidelines` cuando el usuario pida:

- revisar la UI o auditar el diseño;
- comprobar la accesibilidad o la experiencia de usuario (UX);
- contrastar la app con las buenas prácticas de interfaces web.
