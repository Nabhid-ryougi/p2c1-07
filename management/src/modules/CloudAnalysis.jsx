
import { useState } from 'react'
import {
  Cloud,
  Plus,
  Pencil,
  Trash2,
  ExternalLink
} from 'lucide-react'

const emptyProvider = {
  name: '',
  compute: '',
  network: '',
  database: '',
  security: '',
  availability: '',
  storage: '',
  region: '',
  configuration: '',
  cost: '',
  source: '',
  estimateDate: '',
  benefits: '',
  limitations: '',
  risks: ''
}

const templates = [
  {
    ...emptyProvider,
    id: 'AWS',
    name: 'Amazon Web Services',
    compute: 'Amazon EC2',
    network: 'Amazon VPC, Internet Gateway y Security Groups',
    database: 'PostgreSQL instalado en EC2 privada',
    security: 'Security Groups, IAM, CloudTrail y controles a nivel de sistema operativo.',
    availability: 'Availability Zones, snapshots y respaldos automatizados.',
    storage: 'Amazon EBS',
    region: 'us-east-1',
    configuration: '2 instancias t3.micro Linux, 730 horas mensuales, almacenamiento EBS, volumen de respaldo, snapshots y una IPv4 publica.',
    source: 'https://calculator.aws/',
    benefits: 'Compatibilidad con AWS Academy, segmentacion de redes y cumplimiento de la arquitectura exigida.',
    limitations: 'Restricciones academicas para IAM, CloudTrail y cifrado EBS.',
    risks: 'Configuraciones incorrectas, costos por recursos activos y dependencia del proveedor.'
  },
  {
    ...emptyProvider,
    id: 'AZURE',
    name: 'Microsoft Azure',
    compute: 'Azure Virtual Machines',
    network: 'Azure Virtual Network y Network Security Groups',
    database: 'PostgreSQL instalado en una maquina virtual privada',
    security: 'Microsoft Entra ID, RBAC, NSG y controles del sistema operativo.',
    availability: 'Availability Zones, Azure Backup y snapshots.',
    storage: 'Azure Managed Disks',
    region: 'East US',
    configuration: '2 maquinas virtuales Linux B1ms, 730 horas mensuales, discos administrados, respaldos y una IP publica.',
    source: 'https://azure.microsoft.com/en-us/pricing/calculator/',
    benefits: 'Integracion con herramientas Microsoft, gestion de identidades y redes segmentadas.',
    limitations: 'Requiere una suscripcion y adaptacion de la arquitectura solicitada.',
    risks: 'Costos variables, configuracion incorrecta de permisos y dependencia del proveedor.'
  },
  {
    ...emptyProvider,
    id: 'GCP',
    name: 'Google Cloud Platform',
    compute: 'Compute Engine',
    network: 'Virtual Private Cloud y VPC Firewall Rules',
    database: 'PostgreSQL instalado en una maquina virtual privada',
    security: 'Cloud IAM, reglas de firewall, Cloud Audit Logs y controles del sistema operativo.',
    availability: 'Zonas, snapshots y mecanismos de respaldo.',
    storage: 'Persistent Disk',
    region: 'us-east1',
    configuration: '2 maquinas virtuales Linux e2-micro, 730 horas mensuales, discos persistentes, respaldos y una IP publica.',
    source: 'https://cloud.google.com/products/calculator',
    benefits: 'Servicios de infraestructura escalables y administracion flexible de redes.',
    limitations: 'Requiere una cuenta independiente y adaptacion del proyecto.',
    risks: 'Costos de transferencia, errores de configuracion y dependencia del proveedor.'
  }
]

const fields = [
  ['name', 'Nombre del proveedor'],
  ['compute', 'Servicio de computacion'],
  ['network', 'Servicios de red'],
  ['database', 'Base de datos'],
  ['security', 'Controles de seguridad'],
  ['availability', 'Disponibilidad'],
  ['storage', 'Almacenamiento'],
  ['region', 'Region evaluada'],
  ['configuration', 'Configuracion cotizada'],
  ['cost', 'Costo mensual USD'],
  ['source', 'Fuente oficial o URL de cotizacion'],
  ['estimateDate', 'Fecha de cotizacion'],
  ['benefits', 'Beneficios'],
  ['limitations', 'Limitaciones'],
  ['risks', 'Riesgos']
]

const longFields = [
  'security',
  'availability',
  'configuration',
  'benefits',
  'limitations',
  'risks'
]

const initialJustification =
  'Se selecciona AWS porque corresponde al entorno academico exigido y permite implementar dos instancias EC2 en subredes independientes. La arquitectura responde a RF-01 hasta RF-06 y permite aplicar los controles definidos en RNF-01 hasta RNF-11. Las restricciones de AWS Academy se compensaran mediante controles a nivel de sistema operativo. La seleccion prioriza el cumplimiento tecnico, la seguridad y la viabilidad academica, sin afirmar que AWS sea necesariamente el proveedor mas economico.'

export default function CloudAnalysis({
  project,
  setProject
}) {
  const cloud = project.cloud || {}
  const providers = cloud.providers || []

  const [form, setForm] = useState({ ...emptyProvider })
  const [editId, setEditId] = useState(null)

  function update(patch) {
    setProject(previous => ({
      ...previous,
      cloud: {
        ...previous.cloud,
        ...patch
      }
    }))
  }

  function resetForm() {
    setForm({ ...emptyProvider })
    setEditId(null)
  }

  function loadTemplate() {
    if (
      providers.length > 0 &&
      !confirm('¿Reemplazar las alternativas registradas?')
    ) return

    update({
      providers: templates,
      selected: 'AWS',
      justification: initialJustification,
      governance: 'La solucion considera minimo privilegio, control de accesos, monitoreo, continuidad operativa, respaldo y responsabilidad sobre los recursos.',
      assumptions: 'Comparacion de infraestructura Linux bajo demanda durante 730 horas al mes, sin descuentos academicos ni compromisos de permanencia. Los costos deben incluir computacion, almacenamiento, respaldos, direccion IP publica y transferencia estimada. Las configuraciones son aproximadas y deben verificarse en las calculadoras oficiales.'
    })

    resetForm()
  }

  function saveProvider(event) {
    event.preventDefault()

    if (!form.name.trim()) return

    const record = {
      ...form,
      id: editId || crypto.randomUUID()
    }

    update({
      providers: editId
        ? providers.map(provider =>
            provider.id === editId ? record : provider
          )
        : [...providers, record]
    })

    resetForm()
  }

  function editProvider(provider) {
    setForm({ ...emptyProvider, ...provider })
    setEditId(provider.id)
  }

  function removeProvider(id) {
    if (!confirm('¿Eliminar este proveedor?')) return

    update({
      providers: providers.filter(p => p.id !== id),
      selected: cloud.selected === id
        ? ''
        : cloud.selected
    })

    if (editId === id) resetForm()
  }

  const quoted = providers.filter(
    p => p.cost !== '' &&
         p.source &&
         p.estimateDate
  ).length

  const selected = providers.find(
    p => p.id === cloud.selected
  )

  return (
    <>
      <section className="panel">
        <div className="module-heading">
          <div>
            <h2>Analisis de proveedores Cloud</h2>
            <p>Comparacion tecnica y economica.</p>
          </div>

          <button
            className="secondary"
            onClick={loadTemplate}
          >
            <Cloud size={18} />
            Cargar comparacion inicial
          </button>
        </div>

        <div className="stats">
          <article className="stat">
            <span>Proveedores</span>
            <strong>{providers.length}</strong>
          </article>

          <article className="stat">
            <span>Cotizaciones registradas</span>
            <strong>{quoted}</strong>
          </article>

          <article className="stat">
            <span>Costos pendientes</span>
            <strong>{providers.length - quoted}</strong>
          </article>

          <article className="stat">
            <span>Proveedor seleccionado</span>
            <strong style={{ fontSize: 22 }}>
              {selected?.id === 'AWS'
                ? 'AWS'
                : selected?.name || 'Pendiente'}
            </strong>
          </article>
        </div>

        <div className="planning-form">
          <label className="full-field">
            Supuestos de la comparacion
            <textarea
              rows={4}
              value={cloud.assumptions || ''}
              onChange={e =>
                update({ assumptions: e.target.value })
              }
            />
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>Tabla comparativa</h2>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Criterio</th>

                {providers.map(provider => (
                  <th key={provider.id}>
                    {provider.name}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {fields
                .filter(([key]) => key !== 'name')
                .map(([key, label]) => (
                  <tr key={key}>
                    <td><strong>{label}</strong></td>

                    {providers.map(provider => (
                      <td key={provider.id}>
                        {key === 'source' &&
                        /^https?:\/\//i.test(provider.source)
                          ? (
                            <a
                              href={provider.source}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: '#93c5fd' }}
                            >
                              Calculadora oficial
                              <ExternalLink size={13} />
                            </a>
                          )
                          : key === 'cost'
                            ? provider.cost !== ''
                              ? `$${Number(provider.cost).toFixed(2)} USD`
                              : 'Pendiente de cotizacion'
                            : provider[key] || 'Pendiente'}
                      </td>
                    ))}
                  </tr>
                ))}

              <tr>
                <td>Acciones</td>

                {providers.map(provider => (
                  <td key={provider.id}>
                    <div className="row-actions">
                      <button
                        className="edit"
                        title="Editar proveedor"
                        aria-label="Editar proveedor"
                        onClick={() =>
                          editProvider(provider)
                        }
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="delete"
                        title="Eliminar proveedor"
                        aria-label="Eliminar proveedor"
                        onClick={() =>
                          removeProvider(provider.id)
                        }
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>
          {editId
            ? 'Editar proveedor'
            : 'Registrar proveedor'}
        </h2>

        <form
          className="planning-form"
          onSubmit={saveProvider}
        >
          {fields.map(([key, label]) => (
            <label
              key={key}
              className={
                longFields.includes(key)
                  ? 'full-field'
                  : ''
              }
            >
              {label}

              {longFields.includes(key) ? (
                <textarea
                  rows={3}
                  value={form[key]}
                  onChange={e =>
                    setForm(previous => ({
                      ...previous,
                      [key]: e.target.value
                    }))
                  }
                />
              ) : (
                <input
                  type={
                    key === 'cost'
                      ? 'number'
                      : key === 'estimateDate'
                        ? 'date'
                        : key === 'source'
                          ? 'url'
                          : 'text'
                  }
                  min={key === 'cost' ? 0 : undefined}
                  step={key === 'cost' ? '0.01' : undefined}
                  required={key === 'name'}
                  value={form[key]}
                  onChange={e =>
                    setForm(previous => ({
                      ...previous,
                      [key]: e.target.value
                    }))
                  }
                />
              )}
            </label>
          ))}

          <div className="planning-actions">
            <button className="primary" type="submit">
              <Plus size={17} />

              {editId
                ? 'Guardar cambios'
                : 'Agregar proveedor'}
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
        <h2>Seleccion y justificacion tecnica</h2>

        <div className="planning-form">
          <label className="full-field">
            Proveedor seleccionado

            <select
              value={cloud.selected || ''}
              onChange={e =>
                update({ selected: e.target.value })
              }
            >
              <option value="">
                Seleccionar proveedor
              </option>

              {providers.map(provider => (
                <option
                  key={provider.id}
                  value={provider.id}
                >
                  {provider.name}
                </option>
              ))}
            </select>
          </label>

          <label className="full-field">
            Justificacion respecto a RF y RNF

            <textarea
              rows={6}
              value={cloud.justification || ''}
              onChange={e =>
                update({ justification: e.target.value })
              }
            />
          </label>

          <label className="full-field">
            Coherencia con Gobierno TI

            <textarea
              rows={4}
              value={cloud.governance || ''}
              onChange={e =>
                update({ governance: e.target.value })
              }
            />
          </label>
        </div>
      </section>
    </>
  )
}
