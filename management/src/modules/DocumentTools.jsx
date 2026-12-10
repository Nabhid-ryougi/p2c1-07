
import { useState } from 'react'
import {
  FileText,
  Download,
  Upload,
  Database,
  CheckCircle
} from 'lucide-react'

import { generatePDF } from './generatePDF'

const metadataFields = [
  ['student', 'Nombre completo del estudiante'],
  ['teacher', 'Docente'],
  ['campus', 'Sede'],
  ['website', 'URL de Cloudflare Pages'],
  ['repository', 'URL del repositorio GitHub']
]

function validateProject(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('El archivo no contiene un proyecto válido.')
  }

  if (data.listNumber !== '07') {
    throw new Error('El archivo no corresponde al número de lista 07.')
  }

  if (data.projectName !== 'p2c1-07') {
    throw new Error('El nombre del proyecto no corresponde.')
  }

  const arrays = [
    'tasks',
    'milestones',
    'controls',
    'implementation',
    'tests',
    'findings',
    'risks'
  ]

  for (const key of arrays) {
    if (
      !Array.isArray(data[key]) ||
      data[key].some(
        item => !item ||
          typeof item !== 'object' ||
          Array.isArray(item)
      )
    ) {
      throw new Error(`La sección ${key} no es válida.`)
    }
  }

  const objects = [
    'metadata',
    'problem',
    'cloud',
    'architecture',
    'evaluation'
  ]

  for (const key of objects) {
    if (
      !data[key] ||
      typeof data[key] !== 'object' ||
      Array.isArray(data[key])
    ) {
      throw new Error(`La sección ${key} no es válida.`)
    }
  }

  if (!Array.isArray(data.problem.requirements)) {
    throw new Error('Los requerimientos no son válidos.')
  }

  if (!Array.isArray(data.cloud.providers)) {
    throw new Error('Los proveedores Cloud no son válidos.')
  }

  if (
    data.controls.some(
      control => !Array.isArray(control.requirements)
    )
  ) {
    throw new Error('La matriz NIST contiene datos inválidos.')
  }

  return data
}

export default function DocumentTools({
  project,
  setProject
}) {
  const [message, setMessage] = useState('')
  const metadata = project.metadata || {}

  function updateMetadata(key, value) {
    setProject(previous => ({
      ...previous,
      metadata: {
        ...previous.metadata,
        [key]: value
      }
    }))
  }

  function downloadJSON() {
    const content = JSON.stringify(project, null, 2)

    const blob = new Blob(
      [content],
      { type: 'application/json' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'proyecto-07.json'

    document.body.appendChild(link)
    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)

    setMessage('Proyecto exportado correctamente.')
  }

  async function importJSON(event) {
    const input = event.target
    const file = input.files?.[0]

    if (!file) return

    try {
      const imported = validateProject(
        JSON.parse(await file.text())
      )

      if (
        !confirm(
          'Esta operación reemplazará los datos actuales. ¿Continuar?'
        )
      ) return

      localStorage.setItem(
        'p2c1-07-project',
        JSON.stringify(imported)
      )

      setProject(imported)

      setMessage(
        'Proyecto importado y restaurado correctamente.'
      )
    } catch (error) {
      setMessage(
        `No se pudo importar: ${error.message}`
      )
    } finally {
      input.value = ''
    }
  }

  function createDocument() {
    try {
      generatePDF(project)
      setMessage('Documento técnico generado correctamente.')
    } catch (error) {
      console.error(error)
      setMessage(`Error al generar el PDF: ${error.message}`)
    }
  }

  const evidenceCount = [
    ...(project.implementation || []),
    ...(project.tests || [])
  ].filter(record => record.evidence).length

  const size = (
    new Blob([JSON.stringify(project)]).size / 1024
  ).toFixed(2)

  return (
    <>
      <section className="panel">
        <div className="module-heading">
          <div>
            <h2>Documento técnico del proyecto</h2>
            <p>
              Generación automática desde los datos registrados.
            </p>
          </div>

          <FileText size={28} color="#60a5fa" />
        </div>

        <div className="planning-form">
          {metadataFields.map(([key, label]) => (
            <label key={key}>
              {label}

              <input
                value={metadata[key] || ''}
                onChange={event =>
                  updateMetadata(key, event.target.value)
                }
              />
            </label>
          ))}

          <label>
            Número de lista

            <input
              value={project.listNumber}
              readOnly
            />
          </label>
        </div>
      </section>

      <div className="stats">
        {[
          ['Tareas', (project.tasks || []).length],
          ['Controles NIST', (project.controls || []).length],
          ['Pruebas', (project.tests || []).length],
          ['Evidencias', evidenceCount]
        ].map(([label, value]) => (
          <article className="stat" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>

      <section className="panel">
        <h2>Contenido del documento</h2>

        {[
          '0. Portada',
          '1. Planificación y gestión',
          '2. Problemática y requerimientos',
          '3. Alternativas Cloud y Multicloud',
          '4. Controles NIST SP 800-53 Rev. 5',
          '5. Implementación y evidencias',
          '6. Validación y hallazgos',
          '7. Evaluación final y Gobierno TI'
        ].map(section => (
          <div className="status-line" key={section}>
            <span>{section}</span>

            <CheckCircle
              size={18}
              color="#60a5fa"
            />
          </div>
        ))}

        <div className="planning-actions">
          <button
            className="primary"
            onClick={createDocument}
          >
            <FileText size={18} />
            Generar documento PDF
          </button>
        </div>

        <p>
          El documento incluirá los datos actuales,
          incluso los registros pendientes.
        </p>
      </section>

      <section className="panel">
        <div className="module-heading">
          <div>
            <h2>Respaldo y restauración</h2>
            <p>Exportación completa del proyecto en JSON.</p>
          </div>

          <Database size={26} color="#60a5fa" />
        </div>

        <p>Tamaño actual de los datos: {size} KB</p>

        <div className="planning-actions">
          <button
            className="primary"
            onClick={downloadJSON}
          >
            <Download size={18} />
            Exportar proyecto JSON
          </button>
        </div>

        <div style={{ marginTop: 24 }}>
          <label>
            <Upload size={18} />
            {' '}Importar proyecto JSON

            <input
              type="file"
              accept=".json,application/json"
              onChange={importJSON}
              style={{ marginTop: 12 }}
            />
          </label>
        </div>

        <p>
          El archivo incluye los registros, tareas,
          controles, pruebas y capturas de evidencia.
        </p>

        <p>
          Revisa que no incluya contraseñas, llaves privadas
          ni información confidencial antes de publicarlo.
        </p>
      </section>

      {message && (
        <section className="panel">
          <strong role="status">{message}</strong>
        </section>
      )}
    </>
  )
}
