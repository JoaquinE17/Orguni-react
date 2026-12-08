import { useCallback, useState } from 'react'
import Header from './components/Header.jsx'
import Shortcuts from './components/Shortcuts.jsx'
import Subjects from './components/Subjects.jsx'
import Timetable from './components/Timetable.jsx'
import AulasMap from './components/AulasMap.jsx'
import Modal from './components/Modal.jsx'
import PersonalizationModal from './features/personalization/PersonalizationModal.jsx'
import usePersonalization from './features/personalization/usePersonalization.js'
import './styles/Layout.css'

function App() {
  const [isPersonalizationOpen, setIsPersonalizationOpen] = useState(false)
  const [showClassrooms, setShowClassrooms] = useState(false)
  const {
    classes,
    subjects,
    exams,
    storageError,
    saveClasses,
    saveSubjects,
    saveExams,
  } = usePersonalization()
  const closePersonalization = useCallback(
    () => setIsPersonalizationOpen(false),
    [],
  )
  const closeClassrooms = useCallback(() => setShowClassrooms(false), [])

  return (
    <>
      <Header onShowClassrooms={() => setShowClassrooms(true)} />
      <main>
        <div className="top-content-row">
          <Shortcuts
            exams={exams}
            classes={classes}
            storageError={storageError}
            onSaveExams={saveExams}
          />
          <Subjects
            subjects={subjects}
            classes={classes}
            storageError={storageError}
            onSave={saveSubjects}
          />
        </div>
        <Timetable
          classes={classes}
          onCustomize={() => setIsPersonalizationOpen(true)}
        />
        {showClassrooms && (
          <Modal
            className="classrooms-modal"
            onClose={closeClassrooms}
            title="Aulas FI"
          >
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
        {isPersonalizationOpen && (
          <PersonalizationModal
            classes={classes}
            storageError={storageError}
            onClose={closePersonalization}
            onSave={saveClasses}
          />
        )}
      </main>
    </>
  )
}

export default App
