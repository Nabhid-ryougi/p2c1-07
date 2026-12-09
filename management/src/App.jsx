import { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Cloud,
  ShieldCheck,
  Server,
  ListChecks,
  FileText,
  Plus,
  Trash2
} from 'lucide-react'
import './App.css'

const modules = [
  { name: 'Resumen', icon: LayoutDashboard },
  { name: 'Planificación', icon: CalendarDays },
  { name: 'Problemática', icon: ClipboardList },
  { name: 'Análisis Cloud', icon: Cloud },
  { name: 'Controles NIST', icon: ShieldCheck },
  { name: 'Implementación', icon: Server },
  { name: 'Validación', icon: ListChecks },
  { name: 'Documento PDF', icon: FileText }
]

const initialTasks = [
  {
    id: 'T01',
    title: 'Preparar entorno de desarrollo',
    role: 'Desarrollo',
    status: 'Completada'
  },
  {
    id: 'T02',
    title: 'Construir sistema de gestión',
    role: 'Desarrollo',
    status: 'En progreso'
  },
  {
    id: 'T03',
    title: 'Configurar infraestructura AWS',
    role: 'Administración',
    status: 'Pendiente'
  },
  {
    id: 'T04',
    title: 'Realizar pruebas de seguridad',
    role: 'Auditoría',
    status: 'Pendiente'
  }
]

function App() {
  const [active, setActive] = useState('Resumen')
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('p2c1-07-tasks')
      return saved ? JSON.parse(saved) : initialTasks
    } catch {
      return initialTasks
    }
  })

  const [taskName, setTaskName] = useState('')
  const [role, setRole] = useState('Desarrollo')

  useEffect(() => {
    localStorage.setItem(
      'p2c1-07-tasks',
      JSON.stringify(tasks)
    )
  }, [tasks])

  const completed = tasks.filter(
    task => task.status === 'Completada'
  ).length

  const progressTasks = tasks.filter(
    task => task.status === 'En progreso'
  ).length

  const pending = tasks.filter(
    task => task.status === 'Pendiente'
  ).length

  const progress = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0

  function addTask(event) {
    event.preventDefault()

    if (!taskName.trim()) return

    setTasks(previous => [
      ...previous,
      {
        id: crypto.randomUUID(),
        title: taskName.trim(),
        role,
        status: 'Pendiente'
      }
    ])

    setTaskName('')
  }

  function updateStatus(id, status) {
    setTasks(previous =>
      previous.map(task =>
        task.id === id ? { ...task, status } : task
      )
    )
  }

  function deleteTask(id) {
    setTasks(previous =>
      previous.filter(task => task.id !== id)
    )
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <ShieldCheck size={32} />
          <div>
            <h2>CloudSecure</h2>
            <span>PROYECTO 07</span>
          </div>
        </div>

        <p className="menu-label">ESPACIO DE TRABAJO</p>

        <nav>
          {modules.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={active === name ? 'nav active' : 'nav'}
              onClick={() => setActive(name)}
            >
              <Icon size={19} />
              {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <strong>TI3062</strong>
          <p>Seguridad de la Información</p>
          <span>INACAP · La Serena</span>
        </div>
      </aside>

      <main className="main">
        <header className="header">
          <div>
            <small>PROYECTO INTEGRADOR / {active.toUpperCase()}</small>
            <h1>{active === 'Resumen' ? 'Panel de control' : active}</h1>
            <p>Seguridad en infraestructura Cloud y Redes</p>
          </div>
          <span className="project-id">LISTA 07</span>
        </header>

        {active === 'Resumen' && (
          <>
            <div className="stats">
              {[
                ['Avance de tareas', `${progress}%`],
                ['Tareas totales', tasks.length],
                ['En progreso', progressTasks],
                ['Completadas', completed]
              ].map(([label, value]) => (
                <article className="stat" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </article>
              ))}
            </div>

            <section className="panel">
              <h2>Avance del proyecto</h2>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p>{completed} de {tasks.length} tareas completadas</p>
            </section>

            <section className="panel">
              <h2>Estado de la planificación</h2>
              <div className="status-line">
                <span>Pendientes</span>
                <strong>{pending}</strong>
              </div>
              <div className="status-line">
                <span>En progreso</span>
                <strong>{progressTasks}</strong>
              </div>
              <div className="status-line">
                <span>Completadas</span>
                <strong>{completed}</strong>
              </div>
            </section>
          </>
        )}

        {active === 'Planificación' && (
          <section className="panel">
            <h2>Gestión de tareas</h2>

            <form className="task-form" onSubmit={addTask}>
              <input
                aria-label="Nombre de tarea"
                placeholder="Nombre de la nueva tarea"
                value={taskName}
                onChange={event => setTaskName(event.target.value)}
                required
              />

              <select
                aria-label="Rol responsable"
                value={role}
                onChange={event => setRole(event.target.value)}
              >
                <option>Administración</option>
                <option>Desarrollo</option>
                <option>Auditoría</option>
              </select>

              <button className="primary" type="submit">
                <Plus size={18} /> Agregar
              </button>
            </form>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Tarea</th>
                    <th>Responsable</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map(task => (
                    <tr key={task.id}>
                      <td>{task.title}</td>
                      <td>{task.role}</td>
                      <td>
                        <select
                          aria-label={`Estado de ${task.title}`}
                          value={task.status}
                          onChange={event =>
                            updateStatus(task.id, event.target.value)
                          }
                        >
                          <option>Pendiente</option>
                          <option>En progreso</option>
                          <option>Completada</option>
                        </select>
                      </td>
                      <td>
                        <button
                          className="delete"
                          aria-label={`Eliminar ${task.title}`}
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {!['Resumen', 'Planificación'].includes(active) && (
          <section className="panel empty">
            <FileText size={42} />
            <h2>{active}</h2>
            <p>Módulo pendiente de implementación.</p>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
