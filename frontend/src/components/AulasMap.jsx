import '../styles/AulasMap.css'

const libraryFloors = [
  ['A24', 'A23', 'A22', 'A21', 'A20'],
  ['A19', 'A18', 'A17'],
  ['A16', 'A14', 'A15'],
]

function Floor({ rooms, level }) {
  return (
    <div className={`floor floor-${level}`} aria-label={level}>
      {rooms.map((room) => (
        <span key={room}>{room}</span>
      ))}
    </div>
  )
}

function AulasMap() {
  return (
    <div className="aulas-map" aria-label="Plano esquemático de aulas">
      <div className="pilot-wing">
        <Floor
          level="pilot-first"
          rooms={['A11', 'A12', 'S2/S6', 'S5/S20', 'S/Comp']}
        />
        <div className="floor floor-pilot-ground">Planta Piloto</div>
      </div>

      <div className="library-wing">
        {libraryFloors.map((rooms, index) => (
          <Floor key={index} level={`library-${3 - index}`} rooms={rooms} />
        ))}
        <div className="floor floor-ground">Biblioteca</div>
        <div className="floor floor-amphitheater">Anfiteatro</div>
        <div className="floor floor-ground-rooms">
          <span>Gabinete</span>
          <span>Tutoría</span>
        </div>
        <Floor level="office-first" rooms={['A31', 'A30', 'Gabinete']} />
        <Floor level="library-second" rooms={['A29', 'A28', 'A27', 'A26', 'A25']} />
      </div>
    </div>
  )
}

export default AulasMap
