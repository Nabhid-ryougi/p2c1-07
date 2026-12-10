
import RecordEditor from './RecordEditor'

const mandatoryTests = [
  [
    'P1',
    'Acceso a la aplicación desde Internet',
    'La aplicación permite insertar y listar registros.',
    'SI-10'
  ],
  [
    'P2',
    'Escaneo externo de la base de datos',
    'Sin acceso externo y sin IP pública.',
    'SC-7'
  ],
  [
    'P3',
    'Conexión web hacia base de datos',
    'Conexión exitosa desde web-07 mediante usuario exclusivo.',
    'AC-3'
  ],
  [
    'P4',
    'Salida a Internet desde bd-07',
    'La conexión hacia Internet falla.',
    'SC-7'
  ],
  [
    'P5',
    'SSH mediante contraseña o root',
    'Acceso rechazado.',
    'AC-17'
  ],
  [
    'P6',
    'SSH administrativo sin TOTP',
    'Acceso rechazado sin segundo factor.',
    'IA-2(1)'
  ],
  [
    'P7',
    'Comando no autorizado en sudoers',
    'Comando denegado y registrado en auditd.',
    'AC-6'
  ],
  [
    'P8',
    'Lectura del volumen LUKS cerrado',
    'Información cifrada e ilegible.',
    'SC-28'
  ]
].map(([code, title, expected, control]) => ({
  id: code,
  code,
  title,
  objective: title,
  expected,
  control,
  status: 'Pendiente',
  command: '',
  obtained: '',
  date: '',
  evidence: ''
}))

export default function Validation({
  project,
  setProject
}) {
  const tests = project.tests || []
  const findings = project.findings || []
  const risks = project.risks || []
  const evaluation = project.evaluation || {}

  const controls = (project.controls || []).map(c => ({
    value: c.code,
    label: `${c.code} - ${c.name}`
  }))

  const requirements = (project.problem?.requirements || [])
    .map(r => ({
      value: r.code,
      label: `${r.code} - ${r.description}`
    }))

  function update(key, value) {
    setProject(previous => ({
      ...previous,
      [key]: value
    }))
  }

  function updateEvaluation(key, value) {
    setProject(previous => ({
      ...previous,
      evaluation: {
        ...previous.evaluation,
        [key]: value
      }
    }))
  }

  function loadTests() {
    const missing = mandatoryTests.filter(
      test => !tests.some(t => t.code === test.code)
    )

    update('tests', [...tests, ...missing])
  }

  const testFields = [
    { key: 'code', label: 'ID de prueba', required: true },
    { key: 'title', label: 'Nombre de la prueba', required: true },
    { key: 'date', label: 'Fecha de ejecución', type: 'date' },
    {
      key: 'control',
      label: 'Control NIST asociado',
      type: 'select',
      options: controls,
      required: true
    },
    {
      key: 'status',
      label: 'Resultado',
      type: 'select',
      default: 'Pendiente',
      options: ['Pendiente', 'Aprobada', 'Fallida'],
      required: true
    },
    {
      key: 'objective',
      label: 'Objetivo',
      type: 'textarea',
      required: true
    },
    {
      key: 'command',
      label: 'Comando ejecutado',
      type: 'textarea'
    },
    {
      key: 'expected',
      label: 'Resultado esperado',
      type: 'textarea',
      required: true
    },
    {
      key: 'obtained',
      label: 'Resultado obtenido',
      type: 'textarea'
    },
    {
      key: 'correction',
      label: 'Corrección o mejora',
      type: 'textarea'
    }
  ]

  const findingFields = [
    {
      key: 'title',
      label: 'Título del hallazgo',
      required: true
    },
    {
      key: 'type',
      label: 'Clasificación',
      type: 'select',
      options: [
        'Falla',
        'Desviación',
        'Comportamiento esperado',
        'Riesgo'
      ],
      required: true
    },
    {
      key: 'test',
      label: 'Prueba asociada',
      type: 'select',
      options: tests.map(t => ({
        value: t.code,
        label: `${t.code} - ${t.title}`
      }))
    },
    {
      key: 'requirement',
      label: 'RF o RNF asociado',
      type: 'select',
      options: requirements,
      required: true
    },
    {
      key: 'control',
      label: 'Control NIST',
      type: 'select',
      options: controls,
      required: true
    },
    {
      key: 'description',
      label: 'Descripción del hallazgo',
      type: 'textarea',
      required: true
    },
    {
      key: 'impact',
      label: 'Impacto técnico u operativo',
      type: 'textarea',
      required: true
    },
    {
      key: 'correction',
      label: 'Corrección o acción de mejora',
      type: 'textarea',
      required: true
    }
  ]

  const riskFields = [
    {
      key: 'title',
      label: 'Nombre del riesgo residual',
      required: true
    },
    {
      key: 'probability',
      label: 'Probabilidad',
      type: 'select',
      options: ['Baja', 'Media', 'Alta'],
      required: true
    },
    {
      key: 'impact',
      label: 'Nivel de impacto',
      type: 'select',
      options: ['Bajo', 'Medio', 'Alto', 'Crítico'],
      required: true
    },
    {
      key: 'control',
      label: 'Control NIST asociado',
      type: 'select',
      options: controls,
      required: true
    },
    {
      key: 'requirement',
      label: 'Requerimiento asociado',
      type: 'select',
      options: requirements,
      required: true
    },
    {
      key: 'description',
      label: 'Descripción del riesgo',
      type: 'textarea',
      required: true
    },
    {
      key: 'consequence',
      label: 'Consecuencia para la operación',
      type: 'textarea',
      required: true
    },
    {
      key: 'improvement',
      label: 'Acción de mejora propuesta',
      type: 'textarea',
      required: true
    },
    {
      key: 'status',
      label: 'Tratamiento del riesgo',
      type: 'select',
      options: ['Abierto', 'Mitigado', 'Aceptado'],
      default: 'Abierto'
    }
  ]

  const evaluationFields = [
    ['confidentiality', 'Confidencialidad'],
    ['integrity', 'Integridad'],
    ['availability', 'Disponibilidad'],
    ['identity', 'Gobierno TI - Identidad'],
    ['access', 'Gobierno TI - Control de accesos'],
    ['monitoring', 'Gobierno TI - Monitoreo y auditoría'],
    ['continuity', 'Gobierno TI - Continuidad operativa'],
    ['backup', 'Gobierno TI - Respaldo y recuperación'],
    ['conclusion', 'Conclusión técnica']
  ]

  return (
    <>
      <section className="panel">
        <div className="module-heading">
          <div>
            <h2>Validación de seguridad</h2>
            <p>Registro de pruebas y resultados verificables.</p>
          </div>

          <button
            className="secondary"
            onClick={loadTests}
          >
            Cargar pruebas P1 a P8
          </button>
        </div>

        <div className="stats">
          {[
            ['Pruebas registradas', tests.length],
            ['Aprobadas', tests.filter(
              t => t.status === 'Aprobada'
            ).length],
            ['Fallidas', tests.filter(
              t => t.status === 'Fallida'
            ).length],
            ['Pendientes', tests.filter(
              t => t.status === 'Pendiente'
            ).length]
          ].map(([label, value]) => (
            <article className="stat" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </article>
          ))}
        </div>
      </section>

      <RecordEditor
        title="Pruebas de validación"
        records={tests}
        fields={testFields}
        allowEvidence
        allowDelete={false}
        validate={form => {
          if (
            tests.some(t =>
              t.code === form.code && t.id !== form.id
            )
          ) {
            return 'El identificador de prueba ya existe.'
          }

          if (form.status !== 'Pendiente') {
            if (
              !form.date ||
              !form.command?.trim() ||
              !form.obtained?.trim() ||
              !form.evidence
            ) {
              return 'Registra fecha, comando, resultado y captura.'
            }
          }

          if (
            form.status === 'Fallida' &&
            !form.correction?.trim()
          ) {
            return 'Documenta la corrección o mejora propuesta.'
          }
        }}
        onChange={value => update('tests', value)}
      />

      <RecordEditor
        title="Hallazgos técnicos"
        records={findings}
        fields={findingFields}
        onChange={value => update('findings', value)}
      />

      <RecordEditor
        title="Riesgos residuales"
        records={risks}
        fields={riskFields}
        onChange={value => update('risks', value)}
      />

      <section className="panel">
        <h2>Análisis CIA y Gobierno TI</h2>

        <p>
          Relaciona cada dimensión con los controles NIST,
          resultados de pruebas e impacto operativo.
        </p>

        <div className="planning-form">
          {evaluationFields.map(([key, label]) => (
            <label key={key} className="full-field">
              {label}

              <textarea
                rows={4}
                value={evaluation[key] || ''}
                onChange={e =>
                  updateEvaluation(key, e.target.value)
                }
              />
            </label>
          ))}
        </div>
      </section>
    </>
  )
}
