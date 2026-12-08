import { useCallback, useState } from 'react'
import SubjectEditorModal from '../features/personalization/SubjectEditorModal.jsx'
import '../styles/Subjects.css'

function Subjects({ subjects, classes, storageError, onSave }) {
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const closeEditor = useCallback(() => setIsEditorOpen(false), [])

  return (
    <section className="subjects-section" aria-labelledby="subjects-title">
      <div className="section-heading subjects-heading">
        <h3 id="subjects-title">Asignaturas</h3>
        <button
          aria-label="Editar asignaturas"
          className="subjects-edit-button"
          onClick={() => setIsEditorOpen(true)}
          title="Editar asignaturas"
          type="button"
        >
          <svg
            aria-hidden="true"
            fill="none"
            height="22"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
            width="22"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
          </svg>
        </button>
      </div>

      <div className="subjects-grid">
        {subjects.map(({ id, title, course, details, links }) => (
          <article className="subject-card" key={id}>
            <h3>
              {title} <sup>[{course}]</sup>
            </h3>
            <div className="subject-details">
              {details.map((detail, index) => (
                <p key={`${id}-detail-${index}`}>{detail}</p>
              ))}
            </div>
            {links.length > 0 && (
              <div className="subject-links">
                {links.map(({ label, href }, index) => (
                  <a
                    href={href}
                    key={`${id}-link-${index}`}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {label}
                  </a>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {isEditorOpen && (
        <SubjectEditorModal
          subjects={subjects}
          classes={classes}
          storageError={storageError}
          onClose={closeEditor}
          onSave={onSave}
        />
      )}
    </section>
  )
}

export default Subjects
