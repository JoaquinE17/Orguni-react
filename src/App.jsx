import Header from './components/Header.jsx'
import Shortcuts from './components/Shortcuts.jsx'
import Subjects from './components/Subjects.jsx'
import Timetable from './components/Timetable.jsx'

function App() {
  return (
    <>
      <Header />
      <main>
        <Shortcuts />
        <Subjects />
        <Timetable />
      </main>
    </>
  )
}

export default App
