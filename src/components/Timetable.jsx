import '../styles/Timetable.css'

const hours = Array.from({ length: 15 }, (_, index) => String(index + 8).padStart(2, '0'))

const days = [
  { name: 'lunes', label: 'Lu', classes: { 13: 'orc', 14: 'orc', 15: 'orc', 16: 'orc', 19: 'edd', 20: 'edd', 21: 'edd', 22: 'edd' } },
  { name: 'martes', label: 'Ma', classes: {} },
  { name: 'miercoles', label: 'Mi', classes: {} },
  { name: 'jueves', label: 'Ju', classes: { 8: 'anm', 9: 'anm', 10: 'anm', 15: 'orc', 16: 'orc', 17: 'orc', 18: 'orc' } },
  { name: 'viernes', label: 'Vi', classes: { 10: 'anm', 11: 'anm', 12: 'anm', 13: 'anm', 17: 'edd', 18: 'edd', 19: 'edd', 20: 'edd' } },
]

const today = new Date().getDay()

function Timetable() {
  return (
    <section className="timetable-section" aria-labelledby="timetable-title">
      <div className="section-heading timetable-heading">
        <span />
        <h2 id="timetable-title">Horarios</h2>
        <span />
      </div>

      <div className="timetable-content">
        <ul className="timetable-legend" aria-label="Referencias de asignaturas">
          <li><span className="legend-dot edd" />EdD</li>
          <li><span className="legend-dot orc" />OrC</li>
          <li><span className="legend-dot anm" />AnM</li>
        </ul>

        <div className="timetable-scroll">
          <div className="week-grid" role="grid" aria-label="Horario semanal">
            {days.map(({ name, label, classes }, dayIndex) => (
              <div
                className={`week-row ${name}`}
                key={name}
                role="row"
                aria-label={name}
              >
                <div
                  className={`day-label${today === dayIndex + 1 ? ' is-today' : ''}`}
                  role="rowheader"
                >
                  {label}
                </div>
                {hours.map((hour) => (
                  <div
                    className={`time-slot${classes[Number(hour)] ? ` ${classes[Number(hour)]}` : ''}`}
                    key={hour}
                    role="gridcell"
                    aria-label={`${hour}:00${classes[Number(hour)] ? `, ${classes[Number(hour)]}` : ''}`}
                  >
                    {hour}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Timetable
