import { useState } from 'react'
import '../styles/Timetable.css'
import { DAYS } from '../features/personalization/data.js'

const hours = Array.from({ length: 16 }, (_, index) => index + 7)

function timeToMinutes(time) {
  const [hour, minute] = time.split(':').map(Number)
  return hour * 60 + minute
}

function Timetable({ classes, onCustomize }) {
  const [today] = useState(() => new Date().getDay())
  const subjects = Array.from(
    new Map(
      classes.map((classItem) => [
        `${classItem.code}-${classItem.color}`,
        { code: classItem.code, color: classItem.color },
      ]),
    ).values(),
  )

  return (
    <section className="timetable-section" aria-labelledby="timetable-title">
      <div className="section-heading timetable-heading">
        <h3 id="timetable-title">Horarios</h3>
        <button
          aria-label="Personalizar mi horario"
          className="personalize-schedule-button"
          onClick={onCustomize}
          title="Personalizar mi horario"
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

      <div className="timetable-content">
        <ul className="timetable-legend" aria-label="Referencias de asignaturas">
          {subjects.map(({ code, color }) => (
            <li key={`${code}-${color}`}>
              <span className={`legend-dot ${color}`} />
              {code}
            </li>
          ))}
        </ul>

        <div className="timetable-scroll">
          <div className="week-grid" role="grid" aria-label="Horario semanal">
            {DAYS.map(({ value, shortLabel }, dayIndex) => (
              <div
                className={`week-row ${value}`}
                key={value}
                role="row"
                aria-label={value}
              >
                <div
                  className={`day-label${today === dayIndex + 1 ? ' is-today' : ''}`}
                  role="rowheader"
                >
                  {shortLabel}
                </div>
                {hours.map((hour) => {
                  const slotStart = hour * 60
                  const slotEnd = slotStart + 60
                  const occupyingClasses = classes.filter((classItem) => {
                    if (classItem.day !== value) return false
                    return (
                      timeToMinutes(classItem.startTime) < slotEnd &&
                      timeToMinutes(classItem.endTime) > slotStart
                    )
                  })
                  const labels = occupyingClasses.map(
                    ({ title, startTime, endTime, location }) =>
                      `${title}, ${startTime} a ${endTime}${location ? `, ${location}` : ''}`,
                  )

                  return (
                    <div
                      className={`time-slot${occupyingClasses[0] ? ` ${occupyingClasses[0].color}` : ''}${occupyingClasses.length > 1 ? ' has-overlap' : ''}`}
                      key={hour}
                      role="gridcell"
                      aria-label={`${String(hour).padStart(2, '0')}:00${labels.length ? `, ${labels.join('; ')}` : ''}`}
                      title={labels.join('\n')}
                    >
                      {String(hour).padStart(2, '0')}
                      {occupyingClasses.length > 1 && (
                        <span className="time-slot-overlap" aria-hidden="true">
                          +{occupyingClasses.length - 1}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Timetable
