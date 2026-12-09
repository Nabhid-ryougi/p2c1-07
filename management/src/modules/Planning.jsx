import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const emptyTask = {
  title: '',
  responsible: '',
  role: 'Desarrollo',
  start: '',
  end: '',
  milestoneId: '',
  dependsOn: '',
  status: 'Pendiente'
}

export default function Planning({
  tasks,
  setTasks,
  milestones,
  setMilestones
}) {
  const [form, setForm] = useState({ ...emptyTask })
  const [editId, setEditId] = useState(null)
  const [milestoneTitle, setMilestoneTitle] = useState('')
  const [milestoneDate, setMilestoneDate] = useState('')

  function change(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }))
  }

  function resetForm() {
    setForm({ ...emptyTask })
    setEditId(null)
  }

  function addMilestone(event) {
    event.preventDefault()

    if (!milestoneTitle.trim() || !milestoneDate) return

    setMilestones(previous => [
      ...previous,
      {
        id: crypto.randomUUID(),
        title: milestoneTitle.trim(),
        date: milestoneDate
      }
    ])

    setMilestoneTitle('')
    setMilestoneDate('')
  }

  function saveTask(event) {
    event.preventDefault()

    if (form.end < form.start) {
      alert('La fecha de término no puede ser anterior al inicio.')
      return
    }

    if (!form.title.trim() || !form.responsible.trim()) {
      alert('Completa el nombre y el responsable.')
      return
    }

    const visited = new Set(editId ? [editId] : [])
    let dependency = form.dependsOn

    while (dependency) {
      if (visited.has(dependency)) {
        alert('No se permiten dependencias circulares.')
        return
      }

      visited.add(dependency)

      dependency = tasks.find(
        task => task.id === dependency
      )?.dependsOn || ''
    }

    const record = {
      ...form,
      title: form.title.trim(),
      responsible: form.responsible.trim(),
      id: editId || crypto.randomUUID()
    }

    setTasks(previous =>
      editId
        ? previous.map(task =>
            task.id === editId ? record : task
          )
        : [...previous, record]
    )

    resetForm()
  }

  function editTask(task) {
    setForm({ ...emptyTask, ...task })
    setEditId(task.id)
  }

  function removeTask(id) {
    if (tasks.some(task => task.dependsOn === id)) {
      alert('Otra tarea depende de este registro.')
      return
    }

    if (!confirm('¿Eliminar esta tarea?')) return

    setTasks(previous =>
      previous.filter(task => task.id !== id)
    )

    if (editId === id) resetForm()
  }

  function updateStatus(id, status) {
    setTasks(previous =>
      previous.map(task =>
        task.id === id ? { ...task, status } : task
      )
    )
  }

  return (
    <>
      <section className="panel">
        <h2>Hitos del proyecto</h2>

        <form className="task-form" onSubmit={addMilestone}>
          <input
            placeholder="Nombre del hito"
            value={milestoneTitle}
            onChange={e => setMilestoneTitle(e.target.value)}
            required
          />

          <input
            type="date"
            aria-label="Fecha del hito"
            value={milestoneDate}
            onChange={e => setMilestoneDate(e.target.value)}
            required
          />

          <button className="primary" type="submit">
            <Plus size={18} /> Agregar hito
          </button>
        </form>

        {milestones.length === 0 && (
          <p>Todavía no hay hitos registrados.</p>
        )}

        {milestones.map(milestone => {
          const related = tasks.filter(
            task => task.milestoneId === milestone.id
          )

          const completed = related.filter(
            task => task.status === 'Completada'
          ).length

          return (
            <div className="status-line" key={milestone.id}>
              <div>
                <strong>{milestone.title}</strong>
                <p>Fecha objetivo: {milestone.date}</p>
              </div>
              <span>
                {completed}/{related.length} tareas
              </span>
            </div>
          )
        })}
      </section>

      <section className="panel">
        <h2>
          {editId ? 'Editar tarea' : 'Registrar nueva tarea'}
        </h2>

        <form className="planning-form" onSubmit={saveTask}>
          <label>
            Nombre de la tarea
            <input
              value={form.title}
              onChange={e => change('title', e.target.value)}
              required
            />
          </label>

          <label>
            Responsable
            <input
              value={form.responsible}
              onChange={e =>
                change('responsible', e.target.value)
              }
              required
            />
          </label>

          <label>
            Rol responsable
            <select
              value={form.role}
              onChange={e => change('role', e.target.value)}
            >
              <option>Administración</option>
              <option>Desarrollo</option>
              <option>Auditoría</option>
            </select>
          </label>

          <label>
            Estado
            <select
              value={form.status}
              onChange={e => change('status', e.target.value)}
            >
              <option>Pendiente</option>
              <option>En progreso</option>
              <option>Completada</option>
            </select>
          </label>

          <label>
            Fecha de inicio
            <input
              type="date"
              value={form.start}
              onChange={e => change('start', e.target.value)}
              required
            />
          </label>

          <label>
            Fecha de término
            <input
              type="date"
              min={form.start}
              value={form.end}
              onChange={e => change('end', e.target.value)}
              required
            />
          </label>

          <label>
            Hito asociado
            <select
              value={form.milestoneId}
              onChange={e =>
                change('milestoneId', e.target.value)
              }
              required
            >
              <option value="">Seleccionar hito</option>

              {milestones.map(m => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </label>

          <label>
            Dependencia
            <select
              value={form.dependsOn}
              onChange={e =>
                change('dependsOn', e.target.value)
              }
            >
              <option value="">Sin dependencia</option>

              {tasks
                .filter(task => task.id !== editId)
                .map(task => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
            </select>
          </label>

          <div className="planning-actions">
            <button className="primary" type="submit">
              {editId ? 'Guardar cambios' : 'Agregar tarea'}
            </button>

            {editId && (
              <button
                className="secondary"
                type="button"
                onClick={resetForm}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Listado de tareas</h2>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Tarea</th>
                <th>Responsable</th>
                <th>Rol</th>
                <th>Inicio</th>
                <th>Término</th>
                <th>Hito</th>
                <th>Dependencia</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {tasks.map(task => (
                <tr key={task.id}>
                  <td>{task.title}</td>
                  <td>{task.responsible || 'Sin asignar'}</td>
                  <td>{task.role}</td>
                  <td>{task.start || 'Pendiente'}</td>
                  <td>{task.end || 'Pendiente'}</td>

                  <td>
                    {milestones.find(
                      m => m.id === task.milestoneId
                    )?.title || 'Sin hito'}
                  </td>

                  <td>
                    {tasks.find(
                      t => t.id === task.dependsOn
                    )?.title || 'Ninguna'}
                  </td>

                  <td>
                    <select
                      aria-label={`Estado de ${task.title}`}
                      value={task.status}
                      onChange={e =>
                        updateStatus(task.id, e.target.value)
                      }
                    >
                      <option>Pendiente</option>
                      <option>En progreso</option>
                      <option>Completada</option>
                    </select>
                  </td>

                  <td>
                    <div className="row-actions">
                      <button
                        className="edit"
                        title="Editar tarea"
                        aria-label="Editar tarea"
                        onClick={() => editTask(task)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="delete"
                        title="Eliminar tarea"
                        aria-label="Eliminar tarea"
                        onClick={() => removeTask(task.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
