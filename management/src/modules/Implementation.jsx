
import RecordEditor from './RecordEditor'

const architectureFields = [
  ['vpc', 'VPC'],
  ['publicSubnet', 'Subred pública'],
  ['privateSubnet', 'Subred privada'],
  ['gateway', 'Internet Gateway'],
  ['webServer', 'Servidor web'],
  ['dbServer', 'Servidor de base de datos'],
  ['webSecurityGroup', 'Security Group web'],
  ['dbSecurityGroup', 'Security Group BD'],
  ['region', 'Región AWS'],
  ['availabilityZone', 'Zona de disponibilidad'],
  ['publicRoute', 'Tabla de rutas pública'],
  ['privateRoute', 'Tabla de rutas privada'],
  ['availabilityReason', 'Justificación de disponibilidad'],
  ['backup', 'Estrategia de respaldo'],
  ['snapshots', 'Estrategia de snapshots']
]

const architectureTemplate = {
  vpc: 'VPC-07 | 10.7.0.0/16',
  publicSubnet: '10.7.1.0/24',
  privateSubnet: '10.7.2.0/24',
  gateway: 'IGW-07',
  webServer: 'web-07 | Ubuntu Server',
  dbServer: 'bd-07 | Ubuntu Server | PostgreSQL',
  webSecurityGroup: 'sg-web-07: HTTP 80 y HTTPS 443 desde Internet. SSH 22 desde la IP de administración.',
  dbSecurityGroup: 'sg-bd-07: PostgreSQL 5432 y SSH 22 exclusivamente desde sg-web-07.',
  region: 'Pendiente de confirmar',
  availabilityZone: 'Pendiente de confirmar',
  publicRoute: '10.7.0.0/16 local; 0.0.0.0/0 hacia IGW-07.',
  privateRoute: '10.7.0.0/16 local, sin ruta hacia Internet.',
  availabilityReason: 'Se propone una arquitectura de dos servidores. La zona se seleccionará considerando disponibilidad de recursos y restricciones de AWS Academy. No existe redundancia completa.',
  backup: 'Respaldo diario de PostgreSQL mediante cron, almacenado en un volumen LUKS montado en /respaldos. Se realizará una restauración de prueba.',
  snapshots: 'Generar snapshots de los volúmenes de ambas instancias y registrar sus identificadores y fechas.'
}

export default function Implementation({
  project,
  setProject
}) {
  const architecture = project.architecture || {}
  const records = project.implementation || []

  const controls = (project.controls || []).map(c => ({
    value: c.code,
    label: `${c.code} - ${c.name}`
  }))

  const tasks = (project.tasks || []).map(t => ({
    value: t.id,
    label: t.title
  }))

  const fields = [
    {
      key: 'title',
      label: 'Título de la configuración',
      required: true
    },
    {
      key: 'date',
      label: 'Fecha',
      type: 'date',
      required: true
    },
    {
      key: 'responsible',
      label: 'Responsable',
      required: true
    },
    {
      key: 'role',
      label: 'Rol',
      type: 'select',
      options: ['Administración', 'Desarrollo', 'Auditoría'],
      required: true
    },
    {
      key: 'component',
      label: 'Componente',
      type: 'select',
      options: [
        'AWS - Red',
        'AWS - EC2',
        'web-07',
        'bd-07',
        'Base de datos',
        'Aplicación web',
        'Cloudflare',
        'GitHub'
      ],
      required: true
    },
    {
      key: 'task',
      label: 'Tarea asociada',
      type: 'select',
      options: tasks
    },
    {
      key: 'control',
      label: 'Control NIST asociado',
      type: 'select',
      options: controls
    },
    {
      key: 'status',
      label: 'Estado',
      type: 'select',
      options: ['Pendiente', 'En progreso', 'Implementado', 'Parcial'],
      default: 'Pendiente',
      required: true
    },
    {
      key: 'command',
      label: 'Comando o configuración aplicada',
      type: 'textarea',
      required: true
    },
    {
      key: 'description',
      label: 'Descripción de la implementación',
      type: 'textarea',
      required: true
    },
    {
      key: 'justification',
      label: 'Justificación técnica',
      type: 'textarea',
      required: true
    }
  ]

  function updateArchitecture(key, value) {
    setProject(previous => ({
      ...previous,
      architecture: {
        ...previous.architecture,
        [key]: value
      }
    }))
  }

  function loadArchitecture() {
    if (
      Object.keys(architecture).length &&
      !confirm('¿Reemplazar el diseño actual?')
    ) return

    setProject(previous => ({
      ...previous,
      architecture: architectureTemplate
    }))
  }

  return (
    <>
      <section className="panel">
        <div className="module-heading">
          <div>
            <h2>Diseño de infraestructura</h2>
            <p>Arquitectura propuesta para el proyecto 07.</p>
          </div>

          <button
            className="secondary"
            onClick={loadArchitecture}
          >
            Cargar topología propuesta
          </button>
        </div>

        <div className="planning-form">
          {architectureFields.map(([key, label]) => (
            <label key={key}>
              {label}

              <textarea
                rows={3}
                value={architecture[key] || ''}
                onChange={e =>
                  updateArchitecture(key, e.target.value)
                }
              />
            </label>
          ))}
        </div>
      </section>

      <div className="stats">
        {[
          ['Configuraciones', records.length],
          ['Implementadas', records.filter(
            r => r.status === 'Implementado'
          ).length],
          ['Con evidencia', records.filter(
            r => r.evidence
          ).length],
          ['Pendientes', records.filter(
            r => r.status !== 'Implementado'
          ).length]
        ].map(([label, value]) => (
          <article className="stat" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>

      <RecordEditor
        title="Bitácora de implementación"
        records={records}
        fields={fields}
        allowEvidence
        validate={form => {
          if (!form.task && !form.control) {
            return 'Asocia el registro a una tarea o control.'
          }

          if (
            form.status === 'Implementado' &&
            !form.evidence
          ) {
            return 'Adjunta una captura de la implementación.'
          }
        }}
        onChange={implementation =>
          setProject(previous => ({
            ...previous,
            implementation
          }))
        }
      />
    </>
  )
}
