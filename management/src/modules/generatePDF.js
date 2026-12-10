
import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'

const labels = {
  title: 'Título',
  name: 'Nombre',
  code: 'Identificador',
  category: 'Categoría',
  context: 'Contexto y problemática',
  actors: 'Actores involucrados',
  processes: 'Procesos afectados',
  needs: 'Necesidades críticas',
  features: 'Características clave',
  dependencies: 'Dependencias',
  limitations: 'Limitaciones',
  objective: 'Objetivo',
  description: 'Descripción',
  date: 'Fecha',
  responsible: 'Responsable',
  role: 'Rol',
  status: 'Estado',
  start: 'Inicio',
  end: 'Término',
  milestoneId: 'Hito asociado',
  dependsOn: 'Dependencia',
  compute: 'Computación',
  network: 'Red',
  database: 'Base de datos',
  security: 'Seguridad',
  availability: 'Disponibilidad',
  storage: 'Almacenamiento',
  region: 'Región',
  configuration: 'Configuración',
  cost: 'Costo mensual USD',
  source: 'Fuente oficial',
  estimateDate: 'Fecha de cotización',
  benefits: 'Beneficios',
  risks: 'Riesgos',
  assumptions: 'Supuestos',
  justification: 'Justificación técnica',
  governance: 'Gobierno TI',
  layer: 'Capa de seguridad',
  component: 'Componente',
  risk: 'Riesgo mitigado',
  implementation: 'Implementación',
  requirements: 'Requerimientos asociados',
  vpc: 'VPC',
  publicSubnet: 'Subred pública',
  privateSubnet: 'Subred privada',
  gateway: 'Internet Gateway',
  webServer: 'Servidor web',
  dbServer: 'Servidor de base de datos',
  webSecurityGroup: 'Security Group web',
  dbSecurityGroup: 'Security Group BD',
  availabilityZone: 'Zona de disponibilidad',
  publicRoute: 'Ruta pública',
  privateRoute: 'Ruta privada',
  availabilityReason: 'Justificación de disponibilidad',
  backup: 'Respaldos',
  snapshots: 'Snapshots',
  task: 'Tarea asociada',
  control: 'Control NIST',
  command: 'Comando ejecutado',
  expected: 'Resultado esperado',
  obtained: 'Resultado obtenido',
  correction: 'Corrección o mejora',
  type: 'Clasificación',
  test: 'Prueba asociada',
  requirement: 'Requerimiento asociado',
  impact: 'Impacto',
  probability: 'Probabilidad',
  consequence: 'Consecuencia operativa',
  improvement: 'Acción de mejora',
  confidentiality: 'Confidencialidad',
  integrity: 'Integridad',
  identity: 'Gobierno TI - Identidad',
  access: 'Gobierno TI - Accesos',
  monitoring: 'Gobierno TI - Monitoreo',
  continuity: 'Gobierno TI - Continuidad',
  conclusion: 'Conclusión técnica',
  evidenceTitle: 'Título de evidencia',
  evidenceDescription: 'Descripción de evidencia',
  evidenceName: 'Archivo de evidencia'
}

export function generatePDF(project) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  })

  const width = doc.internal.pageSize.getWidth()
  const height = doc.internal.pageSize.getHeight()
  const margin = 17
  const contentWidth = width - margin * 2

  let y = margin

  function valueText(value) {
    if (
      value === undefined ||
      value === null ||
      value === ''
    ) return 'Pendiente de registrar'

    if (Array.isArray(value)) {
      return value.length
        ? value.join(', ')
        : 'Sin registros'
    }

    return String(value)
  }

  function newPage() {
    doc.addPage()
    y = margin
  }

  function ensureSpace(space = 15) {
    if (y + space > height - 20) {
      newPage()
    }
  }

  function paragraph(text) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(45, 55, 70)

    const lines = doc.splitTextToSize(
      valueText(text),
      contentWidth
    )

    lines.forEach(line => {
      ensureSpace(6)
      doc.text(line, margin, y)
      y += 5
    })

    y += 3
  }

  function heading(text, size = 14) {
    ensureSpace(20)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(size)
    doc.setTextColor(30, 58, 95)

    const lines = doc.splitTextToSize(text, contentWidth)

    lines.forEach(line => {
      ensureSpace(8)
      doc.text(line, margin, y)
      y += size >= 18 ? 9 : 7
    })

    y += 3
  }

  function section(number, name) {
    newPage()
    heading(`${number}. ${name}`, 18)
  }

  function table(headers, rows) {
    ensureSpace(25)

    autoTable(doc, {
      startY: y,
      head: [headers],
      body: rows.length
        ? rows.map(row => row.map(valueText))
        : [headers.map((_, index) =>
            index === 0 ? 'Sin registros' : ''
          )],
      theme: 'grid',
      margin: {
        top: 17,
        bottom: 20,
        left: margin,
        right: margin
      },
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 3,
        overflow: 'linebreak',
        valign: 'top'
      },
      headStyles: {
        fillColor: [30, 58, 95],
        textColor: [255, 255, 255]
      },
      alternateRowStyles: {
        fillColor: [244, 247, 251]
      }
    })

    y = doc.lastAutoTable.finalY + 8
  }

  function objectTable(object, excluded = []) {
    const rows = Object.entries(object || {})
      .filter(([key]) => !excluded.includes(key))
      .map(([key, value]) => [
        labels[key] || key,
        value
      ])

    table(['Campo', 'Información registrada'], rows)
  }

  function evidence(record) {
    if (!record.evidence) return

    newPage()

    heading(
      record.evidenceTitle || 'Evidencia técnica',
      14
    )

    paragraph(
      `Referencia: ${record.code || record.title || record.id}`
    )

    if (record.control) {
      paragraph(`Control NIST: ${record.control}`)
    }

    if (record.task) {
      const task = (project.tasks || []).find(
        t => t.id === record.task
      )

      paragraph(
        `Tarea asociada: ${task?.title || record.task}`
      )
    }

    paragraph(record.evidenceDescription)

    try {
      const image = doc.getImageProperties(record.evidence)
      const availableHeight = height - y - 23

      if (availableHeight < 40) {
        newPage()
      }

      const maxHeight = height - y - 23

      const ratio = Math.min(
        contentWidth / image.width,
        maxHeight / image.height
      )

      const imageWidth = image.width * ratio
      const imageHeight = image.height * ratio

      const x = (width - imageWidth) / 2

      doc.addImage(
        record.evidence,
        'JPEG',
        x,
        y,
        imageWidth,
        imageHeight
      )

      y += imageHeight + 8
    } catch {
      paragraph(
        'No fue posible incorporar la imagen. Revisar la evidencia original.'
      )
    }
  }

  function records(title, list, includeEvidence = false) {
    heading(title)

    if (!list?.length) {
      paragraph('Sin registros disponibles.')
      return
    }

    list.forEach(record => {
      heading(
        [
          record.code,
          record.title || record.name || 'Registro'
        ].filter(Boolean).join(' - '),
        12
      )

      const excluded = ['id', 'evidence']

      const content = { ...record }

      if (typeof record.evidence === 'string' &&
          !record.evidence.startsWith('data:image/')) {
        content.evidenceReference = record.evidence
      }

      if (content.task) {
        content.task = (project.tasks || []).find(
          t => t.id === record.task
        )?.title || record.task
      }

      objectTable(content, excluded)

      if (includeEvidence) {
        evidence(record)
      }
    })
  }

  const metadata = project.metadata || {}
  const tasks = project.tasks || []
  const milestones = project.milestones || []
  const problem = project.problem || {}
  const cloud = project.cloud || {}
  const controls = project.controls || []
  const tests = project.tests || []

  const completed = tasks.filter(
    t => t.status === 'Completada'
  ).length

  const progress = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0

  // 0. Portada

  doc.setFillColor(30, 58, 95)
  doc.rect(0, 0, width, 12, 'F')

  y = 38

  heading('INACAP', 24)
  paragraph('Seguridad de la Información - TI3062')

  y += 20

  heading('Proyecto Integrador de Seguridad Cloud y Redes', 23)

  paragraph(problem.title || project.projectName)

  y += 12

  objectTable({
    'Estudiante': metadata.student,
    'Número de lista': project.listNumber,
    'Docente': metadata.teacher,
    'Sede': metadata.campus,
    'Fecha de generación': new Date().toLocaleString('es-CL'),
    'Sistema Cloudflare': metadata.website,
    'Repositorio GitHub': metadata.repository
  })

  // 1. Planificación

  section(1, 'Planificación y gestión')

  table(
    ['Indicador', 'Resultado'],
    [
      ['Total de tareas', tasks.length],
      ['Tareas completadas', completed],
      ['Avance', `${progress}%`],
      ['Hitos registrados', milestones.length]
    ]
  )

  heading('Hitos del proyecto')

  table(
    ['Hito', 'Fecha objetivo', 'Avance'],
    milestones.map(m => {
      const related = tasks.filter(
        t => t.milestoneId === m.id
      )

      const done = related.filter(
        t => t.status === 'Completada'
      ).length

      return [
        m.title,
        m.date,
        `${done}/${related.length}`
      ]
    })
  )

  heading('Cronograma de tareas')

  table(
    ['Tarea', 'Rol', 'Responsable', 'Inicio', 'Término', 'Estado'],
    tasks.map(t => [
      t.title,
      t.role,
      t.responsible,
      t.start,
      t.end,
      t.status
    ])
  )

  heading('Dependencias y asociación de hitos')

  table(
    ['Tarea', 'Hito', 'Dependencia'],
    tasks.map(t => [
      t.title,
      milestones.find(m => m.id === t.milestoneId)?.title
        || 'Sin hito',
      tasks.find(item => item.id === t.dependsOn)?.title
        || 'Ninguna'
    ])
  )

  // 2. Problemática

  section(2, 'Problemática y requerimientos')

  objectTable(problem, ['requirements'])

  heading('Requerimientos funcionales y no funcionales')

  table(
    ['ID', 'Categoría', 'Descripción'],
    (problem.requirements || []).map(r => [
      r.code,
      r.category,
      r.description
    ])
  )

  // 3. Análisis Cloud

  section(3, 'Alternativas Cloud y Multicloud')

  paragraph(cloud.assumptions)

  const providers = cloud.providers || []

  const comparisonFields = [
    'compute', 'network', 'database',
    'security', 'availability', 'storage',
    'region', 'configuration', 'cost',
    'source', 'estimateDate', 'benefits',
    'limitations', 'risks'
  ]

  if (providers.length) {
    table(
      ['Criterio', ...providers.map(p => p.name)],
      comparisonFields.map(key => [
        labels[key],
        ...providers.map(p => p[key])
      ])
    )
  }

  heading('Selección y justificación')

  paragraph(
    providers.find(p => p.id === cloud.selected)?.name
  )

  paragraph(cloud.justification)

  heading('Coherencia con Gobierno TI')
  paragraph(cloud.governance)

  // 4. NIST

  section(4, 'Controles NIST SP 800-53 Rev. 5')

  table(
    ['Código', 'Control', 'Capa', 'Estado'],
    controls.map(c => [
      c.code,
      c.name,
      c.layer,
      c.status
    ])
  )

  records('Detalle de controles', controls)

  // 5. Implementación

  section(5, 'Implementación de infraestructura')

  heading('Topología y configuración')
  objectTable(project.architecture)

  records(
    'Bitácora técnica',
    project.implementation,
    true
  )

  // 6. Validación

  section(6, 'Validación y pruebas')

  table(
    ['Prueba', 'Objetivo', 'Estado', 'Control'],
    tests.map(t => [
      t.code,
      t.title,
      t.status,
      t.control
    ])
  )

  records(
    'Detalle de pruebas',
    tests,
    true
  )

  records(
    'Hallazgos técnicos',
    project.findings
  )

  // 7. Evaluación final

  section(7, 'Evaluación final y Gobierno TI')

  heading('Análisis CIA y Gobierno TI')
  objectTable(project.evaluation)

  records(
    'Riesgos residuales y acciones de mejora',
    project.risks
  )

  // Encabezados y numeración

  const pages = doc.getNumberOfPages()

  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)

    doc.setDrawColor(180, 190, 205)
    doc.line(margin, height - 15, width - margin, height - 15)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(100, 110, 125)

    doc.text(
      `${project.projectName} | TI3062 | Lista ${project.listNumber}`,
      margin,
      height - 9
    )

    doc.text(
      `${page} / ${pages}`,
      width - margin,
      height - 9,
      { align: 'right' }
    )
  }

  doc.save(
    `Informe-Tecnico-${project.listNumber}.pdf`
  )
}
