import { useState } from 'react'
import { Plus, Pencil, Trash2, FileText } from 'lucide-react'

const fields = [
  ['title', 'Nombre del caso de estudio'],
  ['context', 'Contexto y problemática'],
  ['actors', 'Actores involucrados'],
  ['processes', 'Procesos afectados'],
  ['needs', 'Necesidades críticas'],
  ['features', 'Características clave'],
  ['dependencies', 'Dependencias'],
  ['limitations', 'Limitaciones'],
  ['objective', 'Objetivo de la solución']
]

const template = {
  title: 'SecureInventory - Inventario de equipos informáticos',

  context: 'Una organización necesita centralizar el registro de sus equipos informáticos. Actualmente utiliza registros manuales y archivos dispersos, lo que dificulta la trazabilidad, actualización y protección de la información.',

  actors: 'Administración: gestiona la infraestructura y los accesos.\nDesarrollo: mantiene la aplicación y su integración con la base de datos.\nAuditoría: verifica los controles de seguridad.\nUsuarios: registran y consultan equipos informáticos.',

  processes: 'Registro de equipos, clasificación, consulta de inventario, administración de información, respaldo y recuperación de datos.',

  needs: 'Centralizar información, prevenir accesos no autorizados, garantizar la integridad de los registros, mantener disponibilidad y recuperar información ante incidentes.',

  features: '1. Aplicación web con formulario de registro.\n2. Base de datos relacional privada.\n3. Segmentación de redes públicas y privadas.\n4. Accesos administrativos protegidos.\n5. Auditoría, cifrado y respaldos automatizados.',

  dependencies: 'AWS Academy, instancias EC2, Ubuntu Server, PostgreSQL, Node.js, React, GitHub, Cloudflare Pages y conectividad a Internet.',

  limitations: 'Restricciones de AWS Academy para administrar IAM, CloudTrail y cifrado EBS. Presupuesto académico limitado. Arquitectura de dos instancias sin redundancia completa. Los controles compensatorios se aplicarán a nivel de sistema operativo.',

  objective: 'Diseñar e implementar una aplicación de inventario segura en AWS, utilizando segmentación de redes, mínimo privilegio, autenticación robusta, auditoría y mecanismos de respaldo.',

  requirements: [
    {
      code: 'RF-01',
      category: 'Funcional',
      description: 'Registrar equipos informáticos mediante un formulario web.'
    },
    {
      code: 'RF-02',
      category: 'Funcional',
      description: 'Consultar los equipos almacenados en la base de datos.'
    },
    {
      code: 'RF-03',
      category: 'Funcional',
      description: 'Clasificar equipos mediante categorías relacionadas.'
    },
    {
      code: 'RF-04',
      category: 'Funcional',
      description: 'Registrar número de serie, nombre, ubicación y estado de cada equipo.'
    },
    {
      code: 'RF-05',
      category: 'Funcional',
      description: 'Validar los datos obligatorios antes de almacenarlos.'
    },
    {
      code: 'RF-06',
      category: 'Funcional',
      description: 'Mantener los registros de forma persistente en PostgreSQL.'
    },
    {
      code: 'RNF-01',
      category: 'Seguridad',
      description: 'Mantener la base de datos en una subred privada sin acceso directo desde Internet.'
    },
    {
      code: 'RNF-02',
      category: 'Seguridad',
      description: 'Aplicar mínimo privilegio a usuarios, grupos y servicios.'
    },
    {
      code: 'RNF-03',
      category: 'Seguridad',
      description: 'Utilizar llaves ED25519 para la autenticación SSH.'
    },
    {
      code: 'RNF-04',
      category: 'Seguridad',
      description: 'Exigir autenticación multifactor TOTP a administradores.'
    },
    {
      code: 'RNF-05',
      category: 'Seguridad',
      description: 'Cifrar los respaldos mediante un volumen LUKS.'
    },
    {
      code: 'RNF-06',
      category: 'Seguridad',
      description: 'Registrar eventos administrativos y cambios críticos mediante auditd.'
    },
    {
      code: 'RNF-07',
      category: 'Disponibilidad',
      description: 'Generar respaldos diarios automatizados y comprobar su restauración.'
    },
    {
      code: 'RNF-08',
      category: 'Seguridad',
      description: 'Aplicar Security Groups y firewall de host en ambas instancias.'
    },
    {
      code: 'RNF-09',
      category: 'Rendimiento',
      description: 'Responder a consultas normales del inventario en menos de tres segundos durante las pruebas.'
    },
    {
      code: 'RNF-10',
      category: 'Seguridad',
      description: 'Mantener las credenciales fuera del código público y utilizar un usuario exclusivo para la aplicación.'
    },
    {
      code: 'RNF-11',
      category: 'Disponibilidad',
      description: 'Mantener snapshots de los volúmenes de ambas instancias.'
    }
  ]
}

const emptyRequirement = {
  code: '',
  category: 'Funcional',
  description: ''
}

export default function Problem({ project, setProject }) {
  const problem = project.problem || {}
  const requirements = problem.requirements || []

  const [form, setForm] = useState({ ...emptyRequirement })
  const [editCode, setEditCode] = useState(null)

  function update(patch) {
    setProject(previous => ({
      ...previous,
      problem: {
        ...previous.problem,
        ...patch
      }
    }))
  }

  function loadTemplate() {
    if (
      Object.keys(problem).length > 0 &&
      !confirm('¿Reemplazar la problemática actual por la propuesta inicial?')
    ) return

    update(template)
    resetForm()
  }

  function resetForm() {
    setForm({ ...emptyRequirement })
    setEditCode(null)
  }

  function saveRequirement(event) {
    event.preventDefault()

    const code = form.code.trim().toUpperCase()
    const description = form.description.trim()

    const validCode = form.category === 'Funcional'
      ? /^RF-\d{2}$/.test(code)
      : /^RNF-\d{2}$/.test(code)

    if (!validCode) {
      alert('Utiliza RF-XX para funcionales o RNF-XX para no funcionales.')
      return
    }

    if (!description) return

    if (
      requirements.some(
        r => r.code === code && r.code !== editCode
      )
    ) {
      alert('Este identificador ya existe.')
      return
    }

    const record = {
      ...form,
      code,
      description
    }

    update({
      requirements: editCode
        ? requirements.map(r =>
            r.code === editCode ? record : r
          )
        : [...requirements, record]
    })

    resetForm()
  }

  function editRequirement(requirement) {
    setForm({ ...requirement })
    setEditCode(requirement.code)
  }

  function removeRequirement(code) {
    if (!confirm(`¿Eliminar ${code}?`)) return

    update({
      requirements: requirements.filter(r => r.code !== code)
    })

    if (editCode === code) resetForm()
  }

  const functional = requirements.filter(
    r => r.category === 'Funcional'
  ).length

  return (
    <>
      <section className="panel">
        <div className="module-heading">
          <div>
            <h2>Definición del caso de estudio</h2>
            <p>La información se guarda automáticamente.</p>
          </div>

          <button
            className="secondary"
            onClick={loadTemplate}
          >
            <FileText size={17} />
            Cargar propuesta inicial
          </button>
        </div>

        <div className="planning-form">
          {fields.map(([key, label]) => (
            <label key={key} className="full-field">
              {label}

              {key === 'title' ? (
                <input
                  value={problem[key] || ''}
                  onChange={e =>
                    update({ [key]: e.target.value })
                  }
                />
              ) : (
                <textarea
                  rows={4}
                  value={problem[key] || ''}
                  onChange={e =>
                    update({ [key]: e.target.value })
                  }
                  placeholder={`Escribe ${label.toLowerCase()}`}
                />
              )}
            </label>
          ))}
        </div>
      </section>

      <div className="stats">
        <article className="stat">
          <span>Requerimientos totales</span>
          <strong>{requirements.length}</strong>
        </article>

        <article className="stat">
          <span>Funcionales</span>
          <strong>{functional}</strong>
        </article>

        <article className="stat">
          <span>No funcionales</span>
          <strong>{requirements.length - functional}</strong>
        </article>

        <article className="stat">
          <span>De seguridad</span>
          <strong>
            {requirements.filter(
              r => r.category === 'Seguridad'
            ).length}
          </strong>
        </article>
      </div>

      <section className="panel">
        <h2>
          {editCode
            ? 'Editar requerimiento'
            : 'Registrar requerimiento'}
        </h2>

        <form
          className="planning-form"
          onSubmit={saveRequirement}
        >
          <label>
            Identificador
            <input
              placeholder="RF-01 o RNF-01"
              value={form.code}
              onChange={e =>
                setForm(p => ({ ...p, code: e.target.value }))
              }
              required
            />
          </label>

          <label>
            Categoría
            <select
              value={form.category}
              onChange={e =>
                setForm(p => ({
                  ...p,
                  category: e.target.value
                }))
              }
            >
              <option>Funcional</option>
              <option>Seguridad</option>
              <option>Disponibilidad</option>
              <option>Rendimiento</option>
            </select>
          </label>

          <label className="full-field">
            Descripción del requerimiento
            <textarea
              rows={3}
              value={form.description}
              onChange={e =>
                setForm(p => ({
                  ...p,
                  description: e.target.value
                }))
              }
              required
            />
          </label>

          <div className="planning-actions">
            <button className="primary" type="submit">
              <Plus size={17} />
              {editCode ? 'Guardar cambios' : 'Agregar'}
            </button>

            {editCode && (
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
        <h2>Listado de requerimientos</h2>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Categoría</th>
                <th>Descripción</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {requirements.map(requirement => (
                <tr key={requirement.code}>
                  <td>{requirement.code}</td>
                  <td>{requirement.category}</td>
                  <td>{requirement.description}</td>

                  <td>
                    <div className="row-actions">
                      <button
                        className="edit"
                        aria-label={`Editar ${requirement.code}`}
                        onClick={() =>
                          editRequirement(requirement)
                        }
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="delete"
                        aria-label={`Eliminar ${requirement.code}`}
                        onClick={() =>
                          removeRequirement(requirement.code)
                        }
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

        {requirements.length === 0 && (
          <p>No hay requerimientos registrados.</p>
        )}
      </section>
    </>
  )
}
