import { useState } from 'react'
import Modal from '../../components/Modal.jsx'
import DeleteIcon from './DeleteIcon.jsx'
import { COLORS, createDefaultClasses, DAYS } from './data.js'
import './Personalization.css'

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
}

function emptyClass() {
  return {
    title: '',
    code: '',
    day: 'lunes',
    startTime: '08:00',
    endTime: '09:00',
    location: '',
    color: 'violet',
  }
}

function PersonalizationModal({ classes, storageError, onClose, onSave }) {
  const [classDraft, setClassDraft] = useState(emptyClass)
  const [editingClassId, setEditingClassId] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [classError, setClassError] = useState('')

  const sortedClasses = [...classes].sort((first, second) => {
    const dayDifference =
      DAYS.findIndex((day) => day.value === first.day) -
      DAYS.findIndex((day) => day.value === second.day)
    return dayDifference || first.startTime.localeCompare(second.startTime)
  })

  function resetClassForm() {
    setClassDraft(emptyClass())
    setEditingClassId(null)
    setIsFormOpen(false)
    setClassError('')
  }

  function addClass() {
    setClassDraft(emptyClass())
    setEditingClassId(null)
    setIsFormOpen(true)
    setClassError('')
  }

  async function saveClass(event) {
    event.preventDefault()
    setClassError('')

    if (!classDraft.title.trim() || !classDraft.code.trim()) {
      setClassError('Completa el nombre y la abreviatura.')
      return
    }

    if (classDraft.startTime >= classDraft.endTime) {
      setClassError('La hora de finalización debe ser posterior al inicio.')
      return
    }

    const nextClass = {
      ...classDraft,
      id: editingClassId ?? createId(),
      title: classDraft.title.trim(),
      code: classDraft.code.trim(),
      location: classDraft.location.trim(),
    }
    const nextClasses = editingClassId
      ? classes.map((item) => (item.id === editingClassId ? nextClass : item))
      : [...classes, nextClass]

    if (await onSave(nextClasses)) resetClassForm()
  }

  async function deleteClass(classId) {
    if (!window.confirm('¿Eliminar esta clase del horario compartido?')) return
    const nextClasses = classes.filter((item) => item.id !== classId)
    if ((await onSave(nextClasses)) && editingClassId === classId) {
      resetClassForm()
    }
  }

  async function restoreDefaultClasses() {
    const confirmed = window.confirm(
      'Se reemplazarán las clases por el horario inicial. ¿Continuar?',
    )
    if (confirmed && (await onSave(createDefaultClasses()))) resetClassForm()
  }

  return (
    <Modal
      className="personalization-modal"
      onClose={onClose}
      title="Horario compartido"
    >
      <p className="personalization-intro">
        Edita las clases del horario compartido. Los cambios se comparten
        mientras el backend esté encendido; al reiniciarlo se perderán.
      </p>

      {storageError && (
        <p className="personal-storage-error" role="alert">
          {storageError}
        </p>
      )}

      <div className="personal-editor-panel">
        <div className="personal-editor-list-heading">
          <h3>Clases de mi semana</h3>
          <div className="personal-editor-list-actions">
            <button
              aria-label="Agregar clase"
              className="personal-add-button"
              onClick={addClass}
              title="Agregar clase"
              type="button"
            >
              +
            </button>
          </div>
        </div>

        {sortedClasses.length === 0 ? (
          <p className="personal-empty-state">
            No tienes clases en tu horario. Pulsa + para agregar una.
          </p>
        ) : (
          <ul className="personal-editor-list">
            {sortedClasses.map((classItem) => (
              <li className="personal-editor-item" key={classItem.id}>
                <button
                  className="personal-item-select"
                  onClick={() => {
                    setClassDraft({ ...classItem })
                    setEditingClassId(classItem.id)
                    setIsFormOpen(true)
                    setClassError('')
                  }}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className={`personal-color-dot ${classItem.color}`}
                  />
                  <strong>{classItem.title}</strong>
                </button>
                <div className="personal-item-actions">
                  <button
                    aria-label={`Eliminar ${classItem.title}`}
                    onClick={() => deleteClass(classItem.id)}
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
          <form className="personal-form" onSubmit={saveClass}>
            <h3>{editingClassId ? 'Editar clase' : 'Agregar clase'}</h3>
            <label>
              Nombre de la clase
              <input
                autoComplete="off"
                maxLength={70}
                onChange={(event) =>
                  setClassDraft({ ...classDraft, title: event.target.value })
                }
                required
                value={classDraft.title}
              />
            </label>
            <div className="personal-form-row">
              <label>
                Abreviatura
                <input
                  autoComplete="off"
                  maxLength={5}
                  onChange={(event) =>
                    setClassDraft({ ...classDraft, code: event.target.value })
                  }
                  required
                  value={classDraft.code}
                />
              </label>
              <label>
                Día
                <select
                  onChange={(event) =>
                    setClassDraft({ ...classDraft, day: event.target.value })
                  }
                  value={classDraft.day}
                >
                  {DAYS.map((day) => (
                    <option key={day.value} value={day.value}>
                      {day.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="personal-form-row personal-form-row-three">
              <label>
                Desde
                <input
                  max="23:00"
                  min="07:00"
                  onChange={(event) =>
                    setClassDraft({
                      ...classDraft,
                      startTime: event.target.value,
                    })
                  }
                  required
                  step="1800"
                  type="time"
                  value={classDraft.startTime}
                />
              </label>
              <label>
                Hasta
                <input
                  max="23:00"
                  min="07:00"
                  onChange={(event) =>
                    setClassDraft({
                      ...classDraft,
                      endTime: event.target.value,
                    })
                  }
                  required
                  step="1800"
                  type="time"
                  value={classDraft.endTime}
                />
              </label>
              <label>
                Color
                <select
                  onChange={(event) =>
                    setClassDraft({ ...classDraft, color: event.target.value })
                  }
                  value={classDraft.color}
                >
                  {COLORS.map((color) => (
                    <option key={color.value} value={color.value}>
                      {color.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {classError && (
              <p className="personal-form-error" role="alert">
                {classError}
              </p>
            )}
            <div className="personal-form-actions">
              <button onClick={resetClassForm} type="button">
                {editingClassId ? 'Cancelar edición' : 'Cancelar'}
              </button>
              <button className="personal-submit" type="submit">
                {editingClassId ? 'Guardar cambios' : 'Agregar clase'}
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}

export default PersonalizationModal
