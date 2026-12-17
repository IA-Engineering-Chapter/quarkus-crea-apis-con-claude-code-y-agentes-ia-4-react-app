---
name: react-rules
description: Genera un proyecto con la estructura de React con TypeScript (Vite, React 19.3.1 o superior, Zustand, Zod, React Hook Form y React Query) y define las reglas para todo el código React del proyecto. Usa esta skill siempre que el usuario pida crear una aplicación, página o componente React, o agregar, modificar, corregir o refactorizar componentes, hooks, estado global, stores, formularios, validaciones, consumo de una API o cualquier lógica de UI en React, aunque no mencione la skill, TypeScript ni las "buenas prácticas".
---

# React rules

Mira si existe `package.json` en la raíz del proyecto:

- **No existe**: genera el proyecto (sección 1) y, si el usuario pidió alguna funcionalidad, agrégala después (secciones 2 a 4).
- **Existe**: ve directo a la sección 2. No regeneres el proyecto, y respeta su estructura y sus librerías si ya resuelven lo mismo (por ejemplo, SWR en lugar de React Query).

En ambos casos, termina con la verificación (sección 5) y el registro en `CLAUDE.md` (sección 6).

## 1. Generar el proyecto

Comprueba la versión estable de React publicada en https://www.npmjs.com/package/react:

```bash
npm view react version
```

Debe ser 19.3.1 o superior; usa la última estable, no `canary` ni `experimental`. Si un proyecto existente tiene una versión menor, avisa y pregunta antes de actualizarla, porque puede romper otras dependencias.

Genera la plantilla en un directorio temporal y cópiala sin sobrescribir. No ejecutes `create-vite` sobre un directorio con archivos: su opción para sobrescribir borra lo que haya, incluidos `README.md` y `.claude/`.

```bash
destino="$PWD"; nombre="$(basename "$PWD")"; tmp="$(mktemp -d)"
(cd "$tmp" && npm create vite@latest "$nombre" -- --template react-ts --no-interactive)
cp -Rn "$tmp/$nombre/." "$destino/"
npm install react@latest react-dom@latest zustand zod react-hook-form @hookform/resolvers
```

Después:

1. Comprueba que `.gitignore` incluya `node_modules`, `dist` y los `.env` locales.
2. Quita el contenido de demostración (`App.css`, los logos y el contador) y deja un `App.tsx` mínimo.
3. Solo si la app va a consumir una API, instala React Query (`npm install @tanstack/react-query`) y monta `QueryClientProvider` en `main.tsx`, con el `QueryClient` creado fuera de los componentes para que la caché no se pierda en cada render.

Si no hay red o un comando falla, informa el error en lugar de escribir a mano una plantilla que aparente venir de Vite.

## 2. Estructura

```
src/
├── components/   componentes reutilizables (ProductForm.tsx)
├── pages/        pantallas que combinan componentes y hooks
├── hooks/        custom hooks (useProducts.ts, useAuth.ts)
├── stores/       stores de Zustand (cartStore.ts)
├── schemas/      esquemas de Zod y sus tipos (product.ts)
├── services/     llamadas HTTP, sin React (productService.ts)
├── App.tsx
└── main.tsx
```

Crea cada carpeta cuando tenga su primer archivo. Todo el código va en `.ts` y `.tsx`. Evita `any`: si un dato es desconocido, usa `unknown` y valídalo. La plantilla activa `verbatimModuleSyntax`, así que los tipos se importan con `import type`.

## 3. Dónde va cada dato

Elegir bien el lugar evita copias del mismo dato que luego se desincronizan.

| Dato | Dónde |
|---|---|
| Se puede calcular desde props o estado | Se calcula en el render, sin `useState` |
| Es propio de la interfaz de un componente (menú abierto, pestaña o filtro activo) | `useState`, en el ancestro común más cercano |
| Campos de un formulario | React Hook Form |
| Viene de una API y se comparte o reutiliza | React Query (o SWR, si el proyecto ya lo usa) |
| Datos principales de la app que no vienen de una API (tareas, carrito, notas) y estado global (sesión, tema) | Store de Zustand |

Los datos principales van en un store aunque hoy los use una sola pantalla: son la parte que crece, y así las acciones quedan en un solo lugar y otra pantalla puede usarlas sin mover el estado. Si deben sobrevivir a una recarga, usa el middleware `persist` de `zustand/middleware` en lugar de un effect, y valida con Zod lo que se recupera.

No copies en Zustand los datos que ya guarda React Query.

### Zod: validar lo que entra a la app

TypeScript no comprueba nada en ejecución, así que valida con Zod los datos externos (respuestas HTTP, `localStorage`, parámetros de URL) y deriva el tipo del esquema para no mantener dos definiciones. Usa `parse` cuando un dato inválido sea un error que deba propagarse, y `safeParse` cuando quieras manejar el fallo ahí mismo.

```ts
// src/schemas/product.ts
import { z } from 'zod'

export const productFormSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  price: z.number('Indica un precio').positive('El precio debe ser mayor que 0'),
})

export const productSchema = productFormSchema.extend({ id: z.number() })

export type ProductFormValues = z.infer<typeof productFormSchema>
export type Product = z.infer<typeof productSchema>
```

### React Query: datos de una API

La función HTTP va en `services/` y el componente usa un custom hook, que concentra la clave de caché y la invalidación. `fetch` no falla con un 4xx o 5xx, por eso se comprueba `response.ok`.

```ts
// src/services/productService.ts
import { z } from 'zod'
import { productSchema } from '../schemas/product'
import type { Product, ProductFormValues } from '../schemas/product'

const URL = '/api/products'

async function request(url: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`La solicitud falló (${response.status})`)
  return response.json()
}

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  return z.array(productSchema).parse(await request(URL, { signal }))
}

export async function createProduct(values: ProductFormValues): Promise<Product> {
  const data = await request(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  })
  return productSchema.parse(data)
}
```

```ts
// src/hooks/useProducts.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createProduct, getProducts } from '../services/productService'

const productsKey = ['products']

export function useProducts() {
  return useQuery({ queryKey: productsKey, queryFn: ({ signal }) => getProducts(signal) })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productsKey }),
  })
}
```

Muestra siempre los estados de carga, error y lista vacía. Si un dato lo usa un solo componente y no necesita caché, basta un custom hook como `useFetch`, con un effect que cancele la petición en su limpieza.

### Zustand: estado global

Define estado y acciones juntos en `create()`. Las acciones devuelven copias nuevas, porque React y Zustand detectan los cambios comparando referencias. Lee solo lo que necesitas con un selector, para que el componente no se vuelva a renderizar por cambios ajenos.

```ts
// src/stores/cartStore.ts
import { create } from 'zustand'
import type { Product } from '../schemas/product'

interface CartState {
  items: Product[]
  addItem: (product: Product) => void
  removeItem: (id: number) => void
}

export const useCartStore = create<CartState>()((set) => ({
  items: [],
  addItem: (product) => set((state) => ({ items: [...state.items, product] })),
  removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
}))
```

Si un selector crea un array u objeto nuevo en cada llamada (`filter`, `map`, `{ a, b }`), envuélvelo en `useShallow` de `zustand/react/shallow`; sin él se produce un bucle de renders.

### Formularios: React Hook Form con Zod

El esquema es la única fuente de las reglas de validación. El formulario avisa al padre con un callback, sin saber qué hará con los datos.

```tsx
// src/components/ProductForm.tsx
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { productFormSchema } from '../schemas/product'
import type { ProductFormValues } from '../schemas/product'

interface ProductFormProps {
  defaultValues?: ProductFormValues
  onSubmit: (values: ProductFormValues) => Promise<void> | void
}

export function ProductForm({ defaultValues, onSubmit }: ProductFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="name">Nombre</label>
      <input id="name" aria-invalid={!!errors.name} {...register('name')} />
      {errors.name && <p role="alert">{errors.name.message}</p>}

      <label htmlFor="price">Precio</label>
      <input
        id="price"
        type="number"
        step="any"
        aria-invalid={!!errors.price}
        {...register('price', { valueAsNumber: true })}
      />
      {errors.price && <p role="alert">{errors.price.message}</p>}

      <button type="submit" disabled={isSubmitting}>Guardar</button>
    </form>
  )
}
```

Para editar otro registro, reinicia el formulario con `key`: `<ProductForm key={product.id} defaultValues={product} onSubmit={...} />`.

## 4. Componentes, hooks y effects

**Componentes**

- Mantenlos pequeños y con una sola responsabilidad. Si uno obtiene datos, los transforma y pinta varias secciones, divídelo.
- Deben ser puros, igual que los hooks: en el render no hagas peticiones, no escribas en `localStorage` ni modifiques variables externas. React puede renderizar varias veces o descartar un render.
- No mutes el estado ni las props. Crea copias: `[...items, item]`, `items.map(...)`, `{ ...user, name }`, `items.toSorted(...)` en lugar de `push`, `splice` o `sort`.
- Para comunicar cambios al padre, recibe un callback por props (`onSelect`, `onSubmit`) y ejecútalo en el handler donde ocurre el cambio, no en un effect que observe el estado.

**Hooks**

- Llámalos solo en el nivel superior de un componente u otro hook, nunca en condicionales, bucles, funciones anidadas o después de un `return` anticipado: React los identifica por su orden.
- Extrae a un custom hook (`useAuth`, `useProducts`) la lógica con estado que se reutilice o que oscurezca el componente. Si no usa hooks, extráela como una función normal.
- Usa `useMemo` para cálculos costosos (filtrar u ordenar listas grandes). Para operaciones triviales solo agrega ruido.

**Listas largas**

Con cientos de filas lo costoso suele ser volver a renderizarlas, no filtrarlas, y `useMemo` no lo evita. Extrae la fila a un componente con `memo` y pásale props estables: valores simples (`checked`, no el array de seleccionados) y un callback que reciba el `id`, estable gracias a `useCallback` con actualización funcional (`setIds((ids) => ...)`) o por ser una acción de Zustand. Así, al marcar una fila solo se renderiza esa. En listas cortas no hace falta.

```tsx
const ProductRow = memo(function ProductRow({ product, checked, onToggle }: ProductRowProps) {
  return (
    <li>
      <label>
        <input type="checkbox" checked={checked} onChange={() => onToggle(product.id)} />
        {product.name}
      </label>
    </li>
  )
})
```

**Effects**

`useEffect` sirve para sincronizar con algo externo a React: una API, el DOM, una suscripción, una librería. Antes de escribir uno, revisa esta tabla:

| Necesidad | Solución |
|---|---|
| Calcular algo desde props o estado | En el render, o `useMemo` si es costoso |
| Responder a un clic, envío o cambio | En el event handler |
| Compartir lógica entre varios eventos | Una función o un custom hook que llamen los handlers |
| Reiniciar el estado al cambiar una prop | `key` en el componente |
| Ajustar parte del estado al cambiar otra | Derivarla, o actualizar ambas en el mismo evento |
| Avisar al padre | Llamar al callback en el handler |
| Obtener datos compartidos de una API | React Query |

Si el effect es necesario, dale un solo propósito, declara todas sus dependencias y devuelve una función de limpieza cuando abra algo (suscripción, timer, petición). No silencies la regla de dependencias del linter: casi siempre señala un error real.

```tsx
// Evita: estado duplicado y un render extra
const [total, setTotal] = useState(0)
useEffect(() => setTotal(items.reduce((sum, item) => sum + item.price, 0)), [items])

// Prefiere
const total = items.reduce((sum, item) => sum + item.price, 0)
```

## 5. Verificar

```bash
npm run lint
npm run build
```

`build` también comprueba los tipos. Lee la salida de `lint` aunque el comando termine bien: las dependencias faltantes y los `setState` dentro de effects aparecen como avisos, no como errores. Corrige los errores y esos avisos antes de terminar, y ejecuta además los tests si el proyecto los tiene. Si algo no se pudo verificar, dilo.

Para iniciar la app en local: `npm run dev` (http://localhost:5173). No termina solo: si lo usas para comprobar algo, lánzalo en segundo plano y detenlo al acabar.

## 6. Registrar en CLAUDE.md

El `CLAUDE.md` de la raíz del proyecto debe contener estas dos secciones. Créalo si no existe; si existe, conserva su contenido y agrega solo lo que falte, sin duplicar.

```markdown
## Available skills

- `react-rules` (`.claude/skills/react-rules/SKILL.md`): genera proyectos React con TypeScript y define las reglas para componentes, hooks, estado, formularios y consumo de APIs.

## Skill trigger rules

Usa `react-rules` antes de escribir código cuando el usuario pida:

- crear una aplicación o un componente React;
- agregar o modificar componentes, hooks, estado, formularios o lógica de UI en React.
```
