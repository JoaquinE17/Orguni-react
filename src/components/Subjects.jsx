import { useState } from 'react'
import Modal from './Modal.jsx'
import '../styles/Subjects.css'

const subjects = [
  {
    title: 'Estructura de Datos',
    course: 'C4',
    details: [
      <>Clase de teoría: Lunes 19hs a 22hs <em>[Virtual]</em></>,
      <>Clase de práctica: Viernes 17hs a 20hs <em>[Aula 18]</em></>,
      <>Modalidad: Mixta</>,
    ],
    links: [
      { label: 'Aula Virtual', href: 'https://virtual.unju.edu.ar/course/view.php?id=2496' },
      { label: 'Zoom', href: 'https://bit.ly/FI-AULA-12' },
    ],
  },
  {
    title: 'Org. de Computadoras',
    course: 'C1',
    details: [
      <>Clase de teoría: Lunes 13hs a 16hs</>,
      <>Clase de práctica: Jueves 15:30hs a 18:30hs</>,
      <>Modalidad: Virtual</>,
    ],
    links: [
      {
        label: 'Cuestionarios',
        href: 'https://virtual.unju.edu.ar/course/view.php?id=2949&section=11#tabs-tree-start',
      },
      { label: 'Aula Virtual', href: 'https://virtual.unju.edu.ar/course/view.php?id=2949' },
    ],
    hasZoomLinks: true,
  },
  {
    title: 'Análisis Matemático',
    course: 'C1',
    details: [
      <>Clase de teoría: Viernes 10:30hs a 13:30hs <em>[Aula 14]</em></>,
      <>Clase de práctica: Jueves de 07 a 10hs <em>[Aula 14]</em></>,
      <>Modalidad: Presencial</>,
    ],
    links: [
      { label: 'Aula Virtual', href: 'https://virtual.unju.edu.ar/course/view.php?id=424' },
    ],
  },
]

function Subjects() {
  const [showZoomLinks, setShowZoomLinks] = useState(false)
  const closeZoomLinks = () => setShowZoomLinks(false)

  return (
    <section className="subjects-section" aria-labelledby="subjects-title">
      <div className="section-heading">
        <span />
        <h2 id="subjects-title">Asignaturas</h2>
        <span />
      </div>

      <div className="subjects-grid">
        {subjects.map(({ title, course, details, links, hasZoomLinks }) => (
          <article className="subject-card" key={title}>
            <h3>
              {title} <sup>[{course}]</sup>
            </h3>
            <div className="subject-details">
              {details.map((detail, index) => (
                <p key={index}>{detail}</p>
              ))}
            </div>
            <div className="subject-links">
              {links.map(({ label, href }) => (
                <a href={href} key={label} target="_blank" rel="noreferrer">
                  {label}
                </a>
              ))}
              {hasZoomLinks && (
                <button onClick={() => setShowZoomLinks(true)} type="button">
                  Zoom
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {showZoomLinks && (
        <Modal className="zoom-modal" onClose={closeZoomLinks} title="Enlaces">
          <div className="zoom-links">
            <a href="https://bit.ly/FI-SALON-6" target="_blank" rel="noreferrer">
              Clase Teórica
            </a>
            <a href="https://bit.ly/FI-SALON-6" target="_blank" rel="noreferrer">
              Clase Práctica
            </a>
          </div>
        </Modal>
      )}
    </section>
  )
}

export default Subjects
