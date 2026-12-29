import { useCallback, useState } from 'react'
import ExamEditorModal from '../features/personalization/ExamEditorModal.jsx'
import '../styles/Shortcuts.css'

function Shortcuts({ exams, classes, storageError, onSaveExams }) {
  const [showExamEditor, setShowExamEditor] = useState(false)
  const closeExamEditor = useCallback(() => setShowExamEditor(false), [])

  return (
    <section className="shortcuts-section" aria-labelledby="page-title">
        <div className="shortcuts-content">
          <h1 id="page-title">Licenciatura en Sistemas</h1>
          <h2>Segundo Cuatrimestre</h2>
          <nav className="shortcut-actions" aria-label="Accesos universitarios">
            <a href="https://virtual.unju.edu.ar/" target="_blank" rel="noreferrer">
              Campus
            </a>
            <a href="https://alumnos.unju.edu.ar/unju/" target="_blank" rel="noreferrer">
              SIU
            </a>
            <a href="https://gimnasio.unju.edu.ar/web/" target="_blank" rel="noreferrer">
              Gym
            </a>
          </nav>
        </div>
        <section
          aria-labelledby="exams-title"
          className="exam-section"
          id="exam-dates"
        >
          <div className="section-heading exam-section-heading">
            <h3 id="exams-title">Parciales</h3>
            <button
              aria-label="Editar parciales"
              className="exam-edit-button"
              onClick={() => setShowExamEditor(true)}
              title="Editar parciales"
              type="button"
            >
              <svg
                aria-hidden="true"
                fill="none"
                height="20"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
                width="20"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
              </svg>
            </button>
          </div>
          <div className="exam-list">
            {exams.map(({ id, code, title, dates }) => (
              <article className="exam-card" key={id}>
                <span className="exam-code">{code}</span>
                <div>
                  <h4>{title}</h4>
                  {dates.map((date, index) => (
                    <p key={`${id}-${index}`}>{date}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>
          {showExamEditor && (
            <ExamEditorModal
              exams={exams}
              classes={classes}
              storageError={storageError}
              onClose={closeExamEditor}
              onSave={onSaveExams}
            />
          )}
        </section>
    </section>
  )
}

export default Shortcuts
