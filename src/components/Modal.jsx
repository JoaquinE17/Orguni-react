import { useEffect, useId, useRef } from 'react'
import '../styles/Modal.css'

function Modal({ title, onClose, children, className = '' }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    dialogRef.current?.focus()

    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        aria-labelledby={titleId}
        aria-modal="true"
        className={`app-modal ${className}`}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="modal-heading">
          <span className="modal-rule" />
          <h2 id={titleId}>{title}</h2>
          <span className="modal-rule" />
        </div>
        {children}
        <button className="modal-close" onClick={onClose} type="button">
          Cerrar
        </button>
      </section>
    </div>
  )
}

export default Modal
