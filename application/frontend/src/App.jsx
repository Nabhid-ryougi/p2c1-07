import { useState, useEffect } from 'react'
import {
  Monitor, Plus, Database,
  RefreshCw, ShieldCheck
} from 'lucide-react'
import './App.css'

const emptyForm = {
  name: '',
  serial: '',
  categoryId: '',
  location: '',
  status: 'Operativo'
}

export default function App() {
  const [form, setForm] = useState({ ...emptyForm })
  const [equipment, setEquipment] = useState([])
  const [categories, setCategories] = useState([])
  const [connected, setConnected] = useState(false)
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadData() {
    try {
      const responses = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/equipment')
      ])

      if (responses.some(r => !r.ok)) {
        throw new Error('Base de datos no disponible')
      }

      const [categoryData, equipmentData] =
        await Promise.all(responses.map(r => r.json()))

      setCategories(categoryData)
      setEquipment(equipmentData)
      setConnected(true)
    } catch {
      setConnected(false)
      setMessage('No hay conexion con PostgreSQL.')
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function change(key, value) {
    setForm(previous => ({
      ...previous,
      [key]: value
    }))
  }

  async function register(event) {
    event.preventDefault()
    setSaving(true)

    try {
      const response = await fetch('/api/equipment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error)
      }

      setForm({ ...emptyForm })
      setMessage(data.message)

      await loadData()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  const filtered = equipment.filter(item =>
    [
      item.name,
      item.serial,
      item.category,
      item.location,
      item.status
    ].join(' ').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <main className="container">
      <header>
        <div className="brand">
          <ShieldCheck size={38} />
          <div>
            <h1>SecureInventory</h1>
            <p>Gestion de activos informaticos | Proyecto 07</p>
          </div>
        </div>

        <span className={connected ? 'online' : 'offline'}>
          <Database size={16} />
          {connected ? 'PostgreSQL conectado' : 'BD sin conexion'}
        </span>
      </header>

      <div className="stats">
        {[
          ['Equipos registrados', equipment.length],
          ['Operativos', equipment.filter(
            e => e.status === 'Operativo'
          ).length],
          ['En mantenimiento', equipment.filter(
            e => e.status === 'En mantenimiento'
          ).length],
          ['Fuera de servicio', equipment.filter(
            e => e.status === 'Fuera de servicio'
          ).length]
        ].map(([label, value]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>

      <section>
        <h2><Plus size={21} /> Registrar equipo</h2>

        <form onSubmit={register}>
          <label>
            Nombre del equipo
            <input
              required
              maxLength={100}
              value={form.name}
              onChange={e => change('name', e.target.value)}
            />
          </label>

          <label>
            Numero de serie
            <input
              required
              maxLength={80}
              value={form.serial}
              onChange={e => change('serial', e.target.value)}
            />
          </label>

          <label>
            Categoria
            <select
              required
              value={form.categoryId}
              onChange={e => change('categoryId', e.target.value)}
            >
              <option value="">Seleccionar categoria</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Ubicacion
            <input
              required
              maxLength={100}
              value={form.location}
              onChange={e => change('location', e.target.value)}
            />
          </label>

          <label>
            Estado
            <select
              value={form.status}
              onChange={e => change('status', e.target.value)}
            >
              <option>Operativo</option>
              <option>En mantenimiento</option>
              <option>Fuera de servicio</option>
            </select>
          </label>

          <div className="actions">
            <button disabled={saving || !connected}>
              <Plus size={17} />
              {saving ? 'Guardando...' : 'Registrar equipo'}
            </button>
          </div>
        </form>

        {message && (
          <p className="message" role="status">{message}</p>
        )}
      </section>

      <section>
        <div className="section-header">
          <h2><Monitor size={21} /> Inventario</h2>

          <button onClick={loadData}>
            <RefreshCw size={16} /> Actualizar
          </button>
        </div>

        <input
          className="search"
          placeholder="Buscar equipo, serie o categoria..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Equipo</th>
                <th>Serie</th>
                <th>Categoria</th>
                <th>Ubicacion</th>
                <th>Estado</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.serial}</td>
                  <td>{item.category}</td>
                  <td>{item.location}</td>
                  <td>{item.status}</td>
                  <td>{new Date(item.created_at)
                    .toLocaleDateString('es-CL')}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filtered.length && (
            <p className="empty">No hay equipos para mostrar.</p>
          )}
        </div>
      </section>

      <footer>
        SecureInventory | TI3062 | INACAP La Serena
      </footer>
    </main>
  )
}
