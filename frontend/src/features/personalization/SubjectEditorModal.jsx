import { useState } from 'react'
import Modal from '../../components/Modal.jsx'
import DeleteIcon from './DeleteIcon.jsx'
import { createDefaultSubjects, getSubjectColor } from './data.js'
import './Personalization.css'
import './SubjectEditor.css'

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
}

function emptySubject() {
  return { title: '', course: '', detailsText: '', links: [] }
}

function subjectDraft(subject) {
  return {
    title: subject.title,
    course: subject.course,
    detailsText: subject.details.join('\n'),
    links: subject.links.map((link) => ({ ...link })),
  }
}

function SubjectEditorModal({ subjects, classes, storageError, onClose, onSave }) {
  const [draft, setDraft] = useState(emptySubject)
  const [editingId, setEditingId] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formError, setFormError] = useState('')

  function resetForm() {
    setDraft(emptySubject())
    setEditingId(null)
    setIsFormOpen(false)
    setFormError('')
  }

  function addSubject() {
    setDraft(emptySubject())
    setEditingId(null)
    setIsFormOpen(true)
    setFormError('')
  }

  async function saveSubject(event) {
    event.preventDefault()
    setFormError('')

    if (!draft.title.trim() || !draft.course.trim()) {
      setFormError('Completa el nombre y el curso.')
      return
    }

    if (
      draft.links.some(
        (link) =>
          !link.label.trim() || !/^https?:\/\/\S+$/i.test(link.href.trim()),
      )
    ) {
      setFormError('Cada botón debe tener un nombre y un enlace válido.')
      return
    }

    const nextSubject = {
      id: editingId ?? createId(),
      title: draft.title.trim(),
      course: draft.course.trim(),
      details: draft.detailsText
        .split(/\r?\n/)
        .map((detail) => detail.trim())
        .filter(Boolean),
      links: draft.links.map((link) => ({
        label: link.label.trim(),
        href: link.href.trim(),
      })),
    }
    const nextSubjects = editingId
      ? subjects.map((subject) =>
          subject.id === editingId ? nextSubject : subject,
        )
      : [...subjects, nextSubject]

    if (await onSave(nextSubjects)) resetForm()
  }

  async function deleteSubject(subjectId) {
    if (!window.confirm('¿Eliminar esta asignatura de la página compartida?')) return
    const nextSubjects = subjects.filter(
      (subject) => subject.id !== subjectId,
    )
    if ((await onSave(nextSubjects)) && editingId === subjectId) resetForm()
  }

  async function restoreDefaults() {
    if (
      window.confirm(
        'Se reemplazarán las asignaturas compartidas por las iniciales. ¿Continuar?',
      ) &&
      (await onSave(createDefaultSubjects()))
    ) {
      resetForm()
    }
  }

  function updateLink(index, property, value) {
    setDraft((current) => ({
      ...current,
      links: current.links.map((link, linkIndex) =>
        linkIndex === index ? { ...link, [property]: value } : link,
      ),
    }))
  }

  return (
    <Modal
      className="personalization-modal subject-editor-modal"
      onClose={onClose}
      title="Editar asignaturas"
    >
      <p className="personalization-intro">
        Modifica los nombres, textos y botones con sus enlaces. Los cambios se
        comparten mientras el backend esté encendido; al reiniciarlo se perderán.
      </p>

      {storageError && (
        <p className="personal-storage-error" role="alert">
          {storageError}
        </p>
      )}

      <div className="personal-editor-list-heading">
        <h3>Mis asignaturas</h3>
        <div className="personal-editor-list-actions">
          <button
            aria-label="Agregar asignatura"
            className="personal-add-button"
            onClick={addSubject}
            title="Agregar asignatura"
            type="button"
          >
            +
          </button>
        </div>
      </div>

      {subjects.length === 0 ? (
        <p className="personal-empty-state">
          No tienes asignaturas. Pulsa + para agregar una.
        </p>
      ) : (
        <ul className="personal-editor-list">
          {subjects.map((subject) => (
            <li className="personal-editor-item" key={subject.id}>
              <button
                className="personal-item-select"
                onClick={() => {
                  setDraft(subjectDraft(subject))
                  setEditingId(subject.id)
                  setIsFormOpen(true)
                  setFormError('')
                }}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={`personal-color-dot ${getSubjectColor(classes, subject)}`}
                />
                <strong>{subject.title}</strong>
              </button>
              <div className="personal-item-actions">
                <button
                  aria-label={`Eliminar ${subject.title}`}
                  onClick={() => deleteSubject(subject.id)}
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
        <form className="personal-form subject-form" onSubmit={saveSubject}>
          <h3>{editingId ? 'Editar asignatura' : 'Agregar asignatura'}</h3>
          <div className="personal-form-row subject-title-row">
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
            <label>
              Comisión
              <input
                autoComplete="off"
                maxLength={12}
                onChange={(event) =>
                  setDraft({ ...draft, course: event.target.value })
                }
                required
                value={draft.course}
              />
            </label>
          </div>

          <label>
            Texto de la tarjeta
            <span className="subject-editor-hint">
              Escribe un detalle por línea.
            </span>
            <textarea
              maxLength={600}
              onChange={(event) =>
                setDraft({ ...draft, detailsText: event.target.value })
              }
              rows="4"
              value={draft.detailsText}
            />
          </label>

          <div className="subject-link-editor-heading">
            <h4>Botones y enlaces</h4>
            <button
              className="personal-text-button"
              onClick={() =>
                setDraft({
                  ...draft,
                  links: [...draft.links, { label: '', href: '' }],
                })
              }
              type="button"
            >
              Agregar botón
            </button>
          </div>
          {draft.links.length === 0 ? (
            <p className="personal-empty-state">
              Esta tarjeta no tiene botones.
            </p>
          ) : (
            <div className="subject-link-editor-list">
              {draft.links.map((link, index) => (
                <div className="subject-link-editor-row" key={index}>
                  <label>
                    Texto del botón
                    <input
                      autoComplete="off"
                      maxLength={50}
                      onChange={(event) =>
                        updateLink(index, 'label', event.target.value)
                      }
                      required
                      value={link.label}
                    />
                  </label>
                  <label>
                    Enlace
                    <input
                      onChange={(event) =>
                        updateLink(index, 'href', event.target.value)
                      }
                      placeholder="https://..."
                      required
                      type="url"
                      value={link.href}
                    />
                  </label>
                  <button
                    aria-label={`Quitar botón ${link.label || index + 1}`}
                    className="subject-remove-link"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        links: draft.links.filter(
                          (_, linkIndex) => linkIndex !== index,
                        ),
                      })
                    }
                    type="button"
                  >
                    <DeleteIcon />
                  </button>
                </div>
              ))}
            </div>
          )}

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
              {editingId ? 'Guardar cambios' : 'Agregar asignatura'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}

export default SubjectEditorModal
