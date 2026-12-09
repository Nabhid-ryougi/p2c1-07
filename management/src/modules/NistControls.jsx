
import { useState } from 'react'
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2
} from 'lucide-react'

const statuses = [
  'Pendiente',
  'En implementación',
  'Implementado',
  'Validado',
  'Parcial'
]

const layers = [
  'Identidad',
  'Red',
  'Aplicación',
  'Proveedor'
]

const emptyControl = {
  code: '',
  name: '',
  layer: 'Identidad',
  component: '',
  risk: '',
  implementation: '',
  requirements: [],
  status: 'Pendiente',
  evidence: ''
}

const templates = [
  ['AC-2', 'Gestión de cuentas', 'Identidad',
    'web-07 y bd-07',
    'Cuentas no autorizadas',
    'Crear y administrar usuarios y grupos funcionales.',
    ['RNF-02']],

  ['AC-3', 'Control de acceso', 'Aplicación',
    'PostgreSQL y sistema operativo',
    'Acceso no autorizado a datos',
    'Restringir permisos de archivos y privilegios SQL.',
    ['RNF-02', 'RNF-10']],

  ['AC-5', 'Separación de funciones', 'Identidad',
    'Usuarios y grupos Ubuntu',
    'Concentración excesiva de privilegios',
    'Separar funciones de administración, desarrollo y auditoría.',
    ['RNF-02']],

  ['AC-6', 'Mínimo privilegio', 'Identidad',
    'Sudoers y permisos',
    'Escalamiento de privilegios',
    'Asignar exclusivamente los permisos necesarios por rol.',
    ['RNF-02', 'RNF-10']],

  ['AC-17', 'Acceso remoto', 'Red',
    'SSH y bastión web-07',
    'Acceso remoto no autorizado',
    'Restringir SSH a orígenes y grupos autorizados.',
    ['RNF-03', 'RNF-08']],

  ['IA-2', 'Identificación y autenticación', 'Identidad',
    'Usuarios Linux',
    'Suplantación de identidad',
    'Utilizar cuentas individuales y autenticación segura.',
    ['RNF-02', 'RNF-03']],

  ['IA-2(1)', 'MFA para cuentas privilegiadas', 'Identidad',
    'SSH administrativo',
    'Compromiso de credenciales administrativas',
    'Exigir llave SSH y código TOTP al administrador.',
    ['RNF-04']],

  ['IA-5', 'Gestión de autenticadores', 'Identidad',
    'Llaves SSH y credenciales',
    'Exposición de secretos',
    'Utilizar llaves ED25519 y proteger credenciales.',
    ['RNF-03', 'RNF-10']],

  ['SC-7', 'Protección de límites de red', 'Red',
    'VPC-07 y Security Groups',
    'Exposición de servicios privados',
    'Segmentar subredes y restringir el puerto 5432 al servidor web.',
    ['RNF-01', 'RNF-08']],

  ['SC-8', 'Protección de datos en tránsito', 'Red',
    'HTTPS y SSH',
    'Interceptación de comunicaciones',
    'Implementar conexiones cifradas y evaluar TLS interno.',
    ['RNF-03', 'RNF-10']],

  ['SC-28', 'Protección de datos en reposo', 'Aplicación',
    'Volumen LUKS',
    'Lectura no autorizada de respaldos',
    'Cifrar el volumen de respaldos y verificar su protección.',
    ['RNF-05']],

  ['AU-2', 'Registro de eventos', 'Identidad',
    'Auditd y SSH',
    'Actividades sin trazabilidad',
    'Definir eventos administrativos y accesos que deben registrarse.',
    ['RNF-06']],

  ['AU-3', 'Contenido de auditoría', 'Identidad',
    'Registros de auditd',
    'Información insuficiente para investigar eventos',
    'Verificar fecha, identidad, acción y resultado de los eventos.',
    ['RNF-06']],

  ['AU-6', 'Revisión de auditoría', 'Identidad',
    'Registros del sistema',
    'Incidentes no detectados',
    'Revisar eventos y documentar hallazgos.',
    ['RNF-06']],

  ['AU-12', 'Generación de auditoría', 'Identidad',
    'Servicio auditd',
    'Ausencia de evidencias administrativas',
    'Configurar reglas de auditoría en ambas instancias.',
    ['RNF-06']],

  ['CM-6', 'Configuración segura', 'Proveedor',
    'Instancias EC2 y Ubuntu',
    'Configuraciones inseguras',
    'Definir y verificar configuraciones de endurecimiento.',
    ['RNF-02', 'RNF-03', 'RNF-08']],

  ['CM-7', 'Funcionalidad mínima', 'Red',
    'Servicios y puertos',
    'Superficie de ataque innecesaria',
    'Mantener habilitados únicamente los servicios requeridos.',
    ['RNF-08']],

  ['CP-9', 'Respaldo del sistema', 'Proveedor',
    'Cron, PostgreSQL y EBS',
    'Pérdida de información',
    'Realizar respaldos diarios y snapshots.',
    ['RNF-07', 'RNF-11']],

  ['CP-10', 'Recuperación del sistema', 'Aplicación',
    'Restauración PostgreSQL',
    'Imposibilidad de recuperar información',
    'Ejecutar y documentar una restauración del respaldo.',
    ['RNF-07']],

  ['SI-10', 'Validación de entradas', 'Aplicación',
    'Formulario y API',
    'Datos inválidos e inyección SQL',
    'Validar entradas y utilizar consultas parametrizadas.',
    ['RF-04', 'RF-05']],

  ['CA-2', 'Evaluación de controles', 'Proveedor',
    'Infraestructura y aplicación',
    'Controles de seguridad no verificados',
    'Ejecutar las pruebas obligatorias y registrar resultados.',
    ['RNF-01', 'RNF-02', 'RNF-04', 'RNF-06']],

  ['RA-3', 'Evaluación de riesgos', 'Proveedor',
    'Arquitectura completa',
    'Riesgos técnicos no identificados',
    'Evaluar riesgos, impacto, controles y medidas de mejora.',
    ['RNF-01', 'RNF-07', 'RNF-08']]
].map(([code, name, layer, component, risk,
        implementation, requirements]) => ({
  ...emptyControl,
  code,
  name,
  layer,
  component,
  risk,
  implementation,
  requirements
}))

const fields = [
  ['code', 'Código NIST'],
  ['name', 'Nombre del control'],
  ['component', 'Punto de aplicación'],
  ['risk', 'Riesgo mitigado'],
  ['implementation', 'Implementación y justificación'],
  ['evidence', 'Referencia de evidencia']
]

export default function NistControls({
  project,
  setProject
}) {
  const controls = project.controls || []
  const requirements = project.problem?.requirements || []

  const [form, setForm] = useState({ ...emptyControl })
  const [editCode, setEditCode] = useState(null)
  const [filter, setFilter] = useState('Todos')

  function updateControls(records) {
    setProject(previous => ({
      ...previous,
      controls: records
    }))
  }

  function change(key, value) {
    setForm(previous => ({
      ...previous,
      [key]: value
    }))
  }

  function resetForm() {
    setForm({ ...emptyControl })
    setEditCode(null)
  }

  function loadTemplate() {
    if (
      controls.length &&
      !confirm('¿Reemplazar los controles actuales?')
    ) return

    updateControls(templates)
    resetForm()
  }

  function saveControl(event) {
    event.preventDefault()

    const code = form.code.trim().toUpperCase()

    if (!/^[A-Z]{2}-\d+(\(\d+\))?$/.test(code)) {
      alert('Utiliza un código válido, por ejemplo AC-6 o IA-2(1).')
      return
    }

    if (
      controls.some(c =>
        c.code === code && c.code !== editCode
      )
    ) {
      alert('El control ya existe.')
      return
    }

    if (
      ['Implementado', 'Validado'].includes(form.status) &&
      !form.evidence.trim()
    ) {
      alert('Registra una referencia de evidencia.')
      return
    }

    const record = { ...form, code }

    updateControls(
      editCode
        ? controls.map(c =>
            c.code === editCode ? record : c
          )
        : [...controls, record]
    )

    resetForm()
  }

  function editControl(control) {
    setForm({ ...emptyControl, ...control })
    setEditCode(control.code)
  }

  function deleteControl(code) {
    if (!confirm(`¿Eliminar ${code}?`)) return

    updateControls(
      controls.filter(c => c.code !== code)
    )

    if (editCode === code) resetForm()
  }

  function toggleRequirement(code) {
    setForm(previous => ({
      ...previous,
      requirements: previous.requirements.includes(code)
        ? previous.requirements.filter(r => r !== code)
        : [...previous.requirements, code]
    }))
  }

  const implemented = controls.filter(c =>
    ['Implementado', 'Validado'].includes(c.status)
  ).length

  const validated = controls.filter(
    c => c.status === 'Validado'
  ).length

  const visible = controls.filter(
    c => filter === 'Todos' || c.layer === filter
  )

  return (
    <>
      <section className="panel">
        <div className="module-heading">
          <div>
            <h2>Controles NIST SP 800-53 Rev. 5</h2>
            <p>
              Matriz de seguridad y trazabilidad.
            </p>
          </div>

          <button
            className="secondary"
            onClick={loadTemplate}
          >
            <ShieldCheck size={18} />
            Cargar controles iniciales
          </button>
        </div>

        <p>
          Fuente oficial:{' '}
          <a
            href="https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#93c5fd' }}
          >
            NIST SP 800-53 Rev. 5
          </a>
        </p>
      </section>

      <div className="stats">
        {[
          ['Controles registrados', controls.length],
          ['Implementados', implemented],
          ['Validados', validated],
          ['Avance', controls.length
            ? `${Math.round(implemented / controls.length * 100)}%`
            : '0%']
        ].map(([label, value]) => (
          <article className="stat" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>

      <section className="panel">
        <h2>Matriz de controles</h2>

        <div className="task-form">
          <select
            aria-label="Filtrar por capa"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="Todos">Todas las capas</option>

            {layers.map(layer => (
              <option key={layer}>{layer}</option>
            ))}
          </select>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Control</th>
                <th>Capa</th>
                <th>Componente</th>
                <th>Riesgo</th>
                <th>RF / RNF</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {visible.map(control => (
                <tr key={control.code}>
                  <td>
                    <strong>{control.code}</strong>
                  </td>
                  <td>{control.name}</td>
                  <td>{control.layer}</td>
                  <td>{control.component}</td>
                  <td>{control.risk}</td>
                  <td>
                    {control.requirements.join(', ')}
                  </td>
                  <td>{control.status}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="edit"
                        aria-label={`Editar ${control.code}`}
                        onClick={() => editControl(control)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="delete"
                        aria-label={`Eliminar ${control.code}`}
                        onClick={() =>
                          deleteControl(control.code)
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

        {!visible.length && (
          <p>No hay controles para mostrar.</p>
        )}
      </section>

      <section className="panel">
        <h2>
          {editCode
            ? `Editar ${editCode}`
            : 'Registrar control NIST'}
        </h2>

        <form
          className="planning-form"
          onSubmit={saveControl}
        >
          {fields.map(([key, label]) => (
            <label
              key={key}
              className={
                ['implementation', 'evidence'].includes(key)
                  ? 'full-field'
                  : ''
              }
            >
              {label}

              {['implementation', 'evidence'].includes(key)
                ? (
                  <textarea
                    rows={3}
                    value={form[key]}
                    required={key === 'implementation'}
                    onChange={e =>
                      change(key, e.target.value)
                    }
                  />
                )
                : (
                  <input
                    value={form[key]}
                    required
                    onChange={e =>
                      change(key, e.target.value)
                    }
                  />
                )}
            </label>
          ))}

          <label>
            Capa de seguridad

            <select
              value={form.layer}
              onChange={e =>
                change('layer', e.target.value)
              }
            >
              {layers.map(layer => (
                <option key={layer}>{layer}</option>
              ))}
            </select>
          </label>

          <label>
            Estado

            <select
              value={form.status}
              onChange={e =>
                change('status', e.target.value)
              }
            >
              {statuses.map(status => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>

          <div className="full-field">
            <h3>Requerimientos asociados</h3>

            {requirements.map(requirement => (
              <label
                key={requirement.code}
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 12
                }}
              >
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={form.requirements.includes(
                    requirement.code
                  )}
                  onChange={() =>
                    toggleRequirement(requirement.code)
                  }
                />

                <span>
                  {requirement.code} - {requirement.description}
                </span>
              </label>
            ))}

            {!requirements.length && (
              <p>
                Registra primero los requerimientos
                en el módulo Problemática.
              </p>
            )}
          </div>

          <div className="planning-actions">
            <button className="primary" type="submit">
              <Plus size={17} />
              {editCode ? 'Guardar cambios' : 'Agregar control'}
            </button>

            {editCode && (
              <button
                type="button"
                className="secondary"
                onClick={resetForm}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>
    </>
  )
}
