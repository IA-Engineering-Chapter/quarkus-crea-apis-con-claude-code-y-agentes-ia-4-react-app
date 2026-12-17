import { useEffect, useState } from 'react'

export interface Product {
  id: number
  name: string
  category: string
  price: number
}

interface Props {
  products: Product[]
  category: string
  onSelectionChange: (ids: number[]) => void
}

export function ProductList({ products, category, onSelectionChange }: Props) {
  const [search, setSearch] = useState('')
  const [filtered, setFiltered] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [selected, setSelected] = useState<number[]>([])

  useEffect(() => {
    const sorted = products.sort((a, b) => a.price - b.price)
    setFiltered(
      sorted.filter(
        (p) => p.category === category && p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    )
  }, [products, category, search])

  useEffect(() => {
    setTotal(filtered.reduce((sum, p) => sum + p.price, 0))
  }, [filtered])

  // Al cambiar de categoría se vacían la búsqueda y la selección
  useEffect(() => {
    setSearch('')
    setSelected([])
  }, [category])

  useEffect(() => {
    onSelectionChange(selected)
  }, [selected, onSelectionChange])

  function toggle(id: number) {
    setSelected(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])
  }

  return (
    <section>
      <input aria-label="Buscar" value={search} onChange={(e) => setSearch(e.target.value)} />
      <p>
        {filtered.length} productos, total {total.toFixed(2)} €
      </p>
      <ul>
        {filtered.map((p) => (
          <li key={p.id}>
            <label>
              <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
              {p.name}: {p.price.toFixed(2)} €
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}
