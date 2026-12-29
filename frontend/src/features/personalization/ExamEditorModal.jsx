import { useState } from 'react'
import Modal from '../../components/Modal.jsx'
import DeleteIcon from './DeleteIcon.jsx'
import { createDefaultExams, getSubjectColor } from './data.js'
import './Personalization.css'
import './ExamEditor.css'

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
}

function emptyExam() {
  return { code: '', title: '', datesText: '' }
}

function examDraft(exam) {
  return {
    code: exam.code,
    title: exam.title,
    datesText: exam.dates.join('\n'),
  }
}

function ExamEditorModal({ exams, classes, storageError, onClose, onSave }) {
  const [draft, setDraft] = useState(emptyExam)
  const [editingId, setEditingId] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formError, setFormError] = useState('')

  function resetForm() {
    setDraft(emptyExam())
    setEditingId(null)
    setIsFormOpen(false)
    setFormError('')
  }

  function addExam() {
    setDraft(emptyExam())
    setEditingId(null)
    setIsFormOpen(true)
    setFormError('')
  }

  async function saveExam(event) {
    event.preventDefault()
    setFormError('')

    if (!draft.code.trim() || !draft.title.trim()) {
      setFormError('Completa el código y el nombre de la asignatura.')
      return
    }

    const nextExam = {
      id: editingId ?? createId(),
      code: draft.code.trim(),
      title: draft.title.trim(),
      dates: draft.datesText
        .split(/\r?\n/)
        .map((date) => date.trim())
        .filter(Boolean),
    }
    const nextExams = editingId
      ? exams.map((exam) => (exam.id === editingId ? nextExam : exam))
      : [...exams, nextExam]

    if (await onSave(nextExams)) resetForm()
  }

  async function deleteExam(examId) {
    if (!window.confirm('¿Eliminar este bloque de parciales?')) return
    const nextExams = exams.filter((exam) => exam.id !== examId)
    if ((await onSave(nextExams)) && editingId === examId) resetForm()
  }

  async function restoreDefaults() {
    if (
      window.confirm('Se reemplazarán los parciales por los valores iniciales. ¿Continuar?') &&
      (await onSave(createDefaultExams()))
    ) {
      resetForm()
    }
  }

  return (
    <Modal
      className="personalization-modal exam-editor-modal"
      onClose={onClose}
      title="Editar parciales"
    >
      <p className="personalization-intro">
        Edita las fechas y los textos que aparecen en la sección. Los cambios
        se comparten mientras el backend esté encendido; al reiniciarlo se
        perderán.
      </p>

      {storageError && (
        <p className="personal-storage-error" role="alert">
          {storageError}
        </p>
      )}

      <div className="personal-editor-list-heading">
        <h3>Asignaturas</h3>
        <div className="personal-editor-list-actions">
          <button
            aria-label="Agregar parcial"
            className="personal-add-button"
            onClick={addExam}
            title="Agregar parcial"
            type="button"
          >
            +
          </button>
        </div>
      </div>

      {exams.length === 0 ? (
        <p className="personal-empty-state">
          Aún no hay parciales. Pulsa + para agregar uno.
        </p>
      ) : (
        <ul className="personal-editor-list">
          {exams.map((exam) => (
            <li className="personal-editor-item" key={exam.id}>
              <button
                className="personal-item-select"
                onClick={() => {
                  setDraft(examDraft(exam))
                  setEditingId(exam.id)
                  setIsFormOpen(true)
                  setFormError('')
                }}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={`personal-color-dot ${getSubjectColor(classes, exam)}`}
                />
                <strong>{exam.title}</strong>
              </button>
              <div className="personal-item-actions">
                <button
                  aria-label={`Eliminar parciales de ${exam.title}`}
                  onClick={() => deleteExam(exam.id)}
                  type="button"
                  title="Eliminar"
                >
                  <DeleteIcon />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {isFormOpen && (
        <form className="personal-form exam-form" onSubmit={saveExam}>
          <h3>{editingId ? 'Editar parciales' : 'Agregar parcial'}</h3>
          <div className="personal-form-row exam-title-row">
            <label>
              Acrónimo
              <input
                autoComplete="off"
                maxLength={8}
                onChange={(event) =>
                  setDraft({ ...draft, code: event.target.value })
                }
                required
                value={draft.code}
              />
            </label>
            <label>
              Asignatura
              <input
                autoComplete="off"
                maxLength={70}
                onChange={(event) =>
                  setDraft({ ...draft, title: event.target.value })
                }
                required
                value={draft.title}
              />
            </label>
          </div>
          <label>
            Fechas y textos
            <span className="exam-editor-hint">
              Escribe un parcial o recuperatorio por línea.
            </span>
            <textarea
              maxLength={600}
              onChange={(event) =>
                setDraft({ ...draft, datesText: event.target.value })
              }
              rows="4"
              value={draft.datesText}
            />
          </label>

          {formError && (
            <p className="personal-form-error" role="alert">
              {formError}
            </p>
          )}
          <div className="personal-form-actions">
            <button onClick={resetForm} type="button">
              {editingId ? 'Cancelar edición' : 'Cancelar'}
            </button>
            <button className="personal-submit" type="submit">
              {editingId ? 'Guardar cambios' : 'Agregar parcial'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}

export default ExamEditorModal
