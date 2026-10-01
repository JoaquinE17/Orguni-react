import { useState } from 'react'
import AulasMap from './AulasMap.jsx'
import Modal from './Modal.jsx'
import '../styles/Shortcuts.css'

const exams = [
  {
    code: 'EdD',
    title: 'Estructura de Datos',
    dates: [
      'Parcial 1: 28 de Septiembre 19hs',
      'Parcial 2: 26 de Octubre 19hs',
      'Rec./Col.: 16 de noviembre 19hs',
    ],
  },
  {
    code: 'OrC',
    title: 'Organización de Computadoras',
    dates: ['Parcial 1: --/-- | Recup.: --/--', 'Parcial 2: --/-- | Recup.: --/--'],
  },
  {
    code: 'AnM',
    title: 'Análisis Matemático',
    dates: ['Parcial 1: --/-- | Recup.: --/--', 'Parcial 2: --/-- | Recup.: --/--'],
  },
]

function Shortcuts() {
  const [activeModal, setActiveModal] = useState(null)
  const closeModal = () => setActiveModal(null)

  return (
    <section className="shortcuts-section" aria-labelledby="page-title">
      <div className="shortcuts-content">
        <h1 id="page-title">Licenciatura en Sistemas</h1>
        <h2>Segundo Cuatrimestre</h2>
        <div className="shortcut-actions">
          <button onClick={() => setActiveModal('exams')} type="button">
            Parciales
          </button>
          <button onClick={() => setActiveModal('classrooms')} type="button">
            Aulas FI
          </button>
        </div>
      </div>

      {activeModal === 'exams' && (
        <Modal className="exams-modal" onClose={closeModal} title="Parciales">
          <div className="exam-list">
            {exams.map(({ code, title, dates }) => (
              <article className="exam-card" key={code}>
                <span className="exam-code">{code}</span>
                <div>
                  <h3>{title}</h3>
                  {dates.map((date) => (
                    <p key={date}>{date}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </Modal>
      )}

      {activeModal === 'classrooms' && (
        <Modal className="classrooms-modal" onClose={closeModal} title="Aulas FI">
          <AulasMap />
          <a
            className="classrooms-link"
            href="https://www.fi.unju.edu.ar/secretarias/sacad/aulas-fiunju.html?highlight=WyJhdWxhcyJd"
            target="_blank"
            rel="noreferrer"
          >
            Consultar disponibilidad de aulas
          </a>
        </Modal>
      )}
    </section>
  )
}

export default Shortcuts
