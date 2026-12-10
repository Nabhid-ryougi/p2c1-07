import { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Cloud,
  ShieldCheck,
  Server,
  ListChecks,
  FileText
} from 'lucide-react'

import Planning from './modules/Planning'
import Problem from './modules/Problem'
import CloudAnalysis from './modules/CloudAnalysis'
import NistControls from './modules/NistControls'
import Implementation from './modules/Implementation'
import Validation from './modules/Validation'
import DocumentTools from './modules/DocumentTools'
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

const initialProject = {
  version: 1,
  listNumber: '07',
  projectName: 'p2c1-07',
  milestones: [],
  problem: {},
  cloud: {},
  controls: [],
  architecture: {},
implementation: [],
tests: [],
findings: [],
risks: [],
evaluation: {},
metadata: {
  student: 'Dilan',
  teacher: 'Daniel Ruz Moreno',
  campus: 'INACAP La Serena',
  website: '',
  repository: 'https://github.com/Nabhid-ryougi/p2c1-07'
},
  tasks: [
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
}

function loadProject() {
  try {
    const saved = JSON.parse(
      localStorage.getItem('p2c1-07-project')
    )

    if (saved && Array.isArray(saved.tasks)) {
      return { ...initialProject, ...saved }
    }

    const oldTasks = JSON.parse(
      localStorage.getItem('p2c1-07-tasks')
    )

    if (Array.isArray(oldTasks)) {
      return {
        ...initialProject,
        tasks: oldTasks
      }
    }
  } catch {
    return initialProject
  }

  return initialProject
}

function App() {
  const [active, setActive] = useState('Resumen')
  const [project, setProject] = useState(loadProject)

  const { tasks, milestones } = project

 useEffect(() => {
  try {
    localStorage.setItem(
      'p2c1-07-project',
      JSON.stringify(project)
    )
  } catch (error) {
    console.error(error)

    alert(
      'No se pudo guardar el proyecto en el navegador. ' +
      'Puede que el almacenamiento esté lleno. ' +
      'No cierres ni recargues la página sin respaldar los datos.'
    )
  }
}, [project])

  function setTasks(update) {
    setProject(previous => ({
      ...previous,
      tasks:
        typeof update === 'function'
          ? update(previous.tasks)
          : update
    }))
  }

  function setMilestones(update) {
    setProject(previous => ({
      ...previous,
      milestones:
        typeof update === 'function'
          ? update(previous.milestones)
          : update
    }))
  }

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
              className={
                active === name ? 'nav active' : 'nav'
              }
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
            <small>
              PROYECTO INTEGRADOR / {active.toUpperCase()}
            </small>

            <h1>
              {active === 'Resumen'
                ? 'Panel de control'
                : active}
            </h1>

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
                ['Completadas', completed],
['Controles NIST', (project.controls || []).length],
['Controles implementados', (project.controls || []).filter(
  c => ['Implementado', 'Validado'].includes(c.status)
).length],
['Controles validados', (project.controls || []).filter(
  c => c.status === 'Validado'
).length],
['Hitos registrados', milestones.length],
['Pruebas aprobadas', (project.tests || []).filter(
  t => t.status === 'Aprobada'
).length],
['Pruebas fallidas', (project.tests || []).filter(
  t => t.status === 'Fallida'
).length],
['Riesgos residuales abiertos', (project.risks || []).filter(
  r => r.status === 'Abierto'
).length],
['Evidencias registradas', [
  ...(project.implementation || []),
  ...(project.tests || [])
].filter(r => r.evidence).length]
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

              <p>
                {completed} de {tasks.length} tareas completadas
              </p>
            </section>

            <section className="panel">
              <h2>Estado de la planificación</h2>

              <div className="status-line">
                <span>Hitos registrados</span>
                <strong>{milestones.length}</strong>
              </div>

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
          <Planning
            tasks={tasks}
            setTasks={setTasks}
            milestones={milestones}
            setMilestones={setMilestones}
          />
        )}

        {active === 'Problemática' && (
  <Problem
    project={project}
    setProject={setProject}
  />
)}

{active === 'Análisis Cloud' && (
  <CloudAnalysis
    project={project}
    setProject={setProject}
  />
)}

{active === 'Controles NIST' && (
  <NistControls
    project={project}
    setProject={setProject}
  />
)}

{active === 'Implementación' && (
  <Implementation
    project={project}
    setProject={setProject}
  />
)}

{active === 'Validación' && (
  <Validation
    project={project}
    setProject={setProject}
  />
)}

{active === 'Documento PDF' && (
  <DocumentTools
    project={project}
    setProject={setProject}
  />
)}
      </main>
    </div>
  )
}

export default App
