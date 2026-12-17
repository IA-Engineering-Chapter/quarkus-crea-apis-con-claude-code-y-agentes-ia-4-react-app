import { useState } from 'react'
import { ProductList } from './components/ProductList'
import type { Product } from './components/ProductList'

const CATEGORIES = ['hogar', 'oficina', 'jardin']

const PRODUCTS: Product[] = Array.from({ length: 5000 }, (_, i) => ({
  id: i + 1,
  name: `Producto ${i + 1}`,
  category: CATEGORIES[i % 3],
  price: ((i * 37) % 500) + 1,
}))

export default function App() {
  const [products] = useState(PRODUCTS)
  const [category, setCategory] = useState(CATEGORIES[0])
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  return (
    <main>
      <h1>Tienda</h1>
      <p>Primer producto del catálogo: {products[0].name}</p>
      <select aria-label="Categoría" value={category} onChange={(e) => setCategory(e.target.value)}>
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <p>{selectedIds.length} seleccionados</p>
      <ProductList products={products} category={category} onSelectionChange={setSelectedIds} />
    </main>
  )
}
