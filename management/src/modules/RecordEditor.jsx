import { useState } from 'react'
import { Plus, Pencil, Trash2, Image } from 'lucide-react'

async function compressImage(file) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error('Selecciona una imagen PNG, JPG o WEBP.')
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error('La imagen supera los 15 MB.')
  }

  const bitmap = await createImageBitmap(file)

  try {
    const canvas = document.createElement('canvas')
    const scale = Math.min(
      1,
      1600 / Math.max(bitmap.width, bitmap.height)
    )

    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))

    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

    let result = canvas.toDataURL('image/jpeg', 0.85)

    for (let quality = 0.75;
      result.length > 180000 && quality >= 0.35;
      quality -= 0.1) {
      result = canvas.toDataURL('image/jpeg', quality)
    }

    if (result.length > 180000) {
      throw new Error(
        'La captura es demasiado grande. Recorta la zona relevante.'
      )
    }

    return result
  } finally {
    bitmap.close()
  }
}

export default function RecordEditor({
  title,
  records = [],
  fields,
  onChange,
  allowEvidence = false,
  allowDelete = true,
  allowAdd = true,
  validate
}) {
  const empty = () => Object.fromEntries(
    fields.map(f => [
      f.key,
      f.default || ''
    ])
  )

  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(false)

  function change(key, value) {
    setForm(previous => ({
      ...previous,
      [key]: value
    }))
  }

  function reset() {
    setForm(empty())
    setEditId(null)
  }

  async function attach(event) {
    const file = event.target.files?.[0]

    if (!file) return

    setLoading(true)

    try {
      const image = await compressImage(file)

      setForm(previous => ({
        ...previous,
        evidence: image,
        evidenceName: file.name
      }))
    } catch (error) {
      alert(error.message)
    } finally {
      setLoading(false)
      event.target.value = ''
    }
  }

  function save(event) {
    event.preventDefault()

    if (form.evidence && (
      !form.evidenceTitle?.trim() ||
      !form.evidenceDescription?.trim()
    )) {
      alert('Completa el título y descripción de la evidencia.')
      return
    }

    const error = validate?.(form)

    if (error) {
      alert(error)
      return
    }

    const record = {
      ...form,
      id: editId || crypto.randomUUID()
    }

    const updated = editId
      ? records.map(r => r.id === editId ? record : r)
      : [...records, record]

    onChange(updated)
    reset()
  }

  function edit(record) {
    setForm({ ...empty(), ...record })
    setEditId(record.id)
  }

  function remove(id) {
    if (!confirm('¿Eliminar este registro?')) return

    onChange(records.filter(r => r.id !== id))

    if (editId === id) reset()
  }

  return (
    <>
      {(allowAdd || editId) && (
        <section className="panel">
          <h2>
            {editId ? 'Editar: ' : 'Registrar: '}
            {title}
          </h2>

          <form className="planning-form" onSubmit={save}>
            {fields.map(field => (
              <label
                key={field.key}
                className={
                  field.type === 'textarea'
                    ? 'full-field'
                    : ''
                }
              >
                {field.label}

                {field.type === 'textarea' ? (
                  <textarea
                    rows={4}
                    required={field.required}
                    value={form[field.key] || ''}
                    onChange={e =>
                      change(field.key, e.target.value)
                    }
                  />
                ) : field.type === 'select' ? (
                  <select
                    required={field.required}
                    value={form[field.key] || ''}
                    onChange={e =>
                      change(field.key, e.target.value)
                    }
                  >
                    <option value="">Seleccionar</option>

                    {(field.options || []).map(option => {
                      const value = typeof option === 'string'
                        ? option
                        : option.value

                      const label = typeof option === 'string'
                        ? option
                        : option.label

                      return (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      )
                    })}
                  </select>
                ) : (
                  <input
                    type={field.type || 'text'}
                    required={field.required}
                    value={form[field.key] || ''}
                    onChange={e =>
                      change(field.key, e.target.value)
                    }
                  />
                )}
              </label>
            ))}

            {allowEvidence && (
              <>
                <label className="full-field">
                  <span>
                    <Image size={16} /> Adjuntar captura
                  </span>

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={attach}
                    disabled={loading}
                  />
                </label>

                <label>
                  Título de la evidencia

                  <input
                    value={form.evidenceTitle || ''}
                    onChange={e =>
                      change('evidenceTitle', e.target.value)
                    }
                  />
                </label>

                <label className="full-field">
                  Descripción de la evidencia

                  <textarea
                    rows={3}
                    value={form.evidenceDescription || ''}
                    onChange={e =>
                      change('evidenceDescription', e.target.value)
                    }
                  />
                </label>

                {form.evidence && (
                  <div className="full-field">
                    <img
                      className="evidence-preview"
                      src={form.evidence}
                      alt="Vista previa de evidencia"
                    />

                    <p>{form.evidenceName}</p>

                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        change('evidence', '')
                        change('evidenceName', '')
                      }}
                    >
                      Quitar captura
                    </button>
                  </div>
                )}
              </>
            )}

            <div className="planning-actions">
              <button
                type="submit"
                className="primary"
                disabled={loading}
              >
                <Plus size={17} />

                {loading
                  ? 'Procesando imagen...'
                  : editId
                    ? 'Guardar cambios'
                    : 'Agregar registro'}
              </button>

              {editId && (
                <button
                  type="button"
                  className="secondary"
                  onClick={reset}
                  disabled={loading}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <h2>{title} ({records.length})</h2>

        {!records.length && (
          <p>No hay registros disponibles.</p>
        )}

        {records.map(record => (
          <article className="record-item" key={record.id}>
            <div className="module-heading">
              <strong>
                {record.code && `${record.code} · `}
                {record.title || record.name || 'Registro'}
              </strong>

              <div className="row-actions">
                {record.status && (
                  <span className="record-status">
                    {record.status}
                  </span>
                )}

                <button
                  className="edit"
                  aria-label="Editar registro"
                  disabled={loading}
                  onClick={() => edit(record)}
                >
                  <Pencil size={17} />
                </button>

                {allowDelete && (
                  <button
                    className="delete"
                    aria-label="Eliminar registro"
                    disabled={loading}
                    onClick={() => remove(record.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
            </div>

            <details>
              <summary>Ver detalles del registro</summary>

              {fields.map(field => (
                <div className="record-detail" key={field.key}>
                  <strong>{field.label}</strong>
                  <p>{record[field.key] || 'Sin registrar'}</p>
                </div>
              ))}

              {record.evidence && (
                <>
                  <h3>{record.evidenceTitle}</h3>
                  <p>{record.evidenceDescription}</p>

                  <img
                    className="evidence-preview"
                    src={record.evidence}
                    alt={record.evidenceTitle || 'Evidencia'}
                  />
                </>
              )}
            </details>
          </article>
        ))}
      </section>
    </>
  )
}
