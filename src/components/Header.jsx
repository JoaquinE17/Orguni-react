import '../styles/Header.css'

const links = [
  { label: 'Campus', href: 'https://virtual.unju.edu.ar/' },
  { label: 'SIU', href: 'https://alumnos.unju.edu.ar/unju/' },
  { label: 'Gym', href: 'https://gimnasio.unju.edu.ar/web/' },
]

function Header() {
  return (
    <>
      <header className="header">
        <a
          className="logoUnjuFi"
          href="https://www.fi.unju.edu.ar/"
          aria-label="Facultad de Ingeniería de la UNJu"
        >
          <span>
            <b>FI<br /></b>
            <b>Unju</b>
          </span>
          <img src="/assets/icono.png" alt="" />
        </a>

        <nav className="navegadorDesktop" aria-label="Enlaces universitarios">
          {links.map(({ label, href }) => (
            <a className="a" key={label} href={href} target="_blank" rel="noreferrer">
              {label}
            </a>
          ))}
          <a
            className="planDeEstudio"
            href="/assets/planEstudio.pdf"
            target="_blank"
            rel="noreferrer"
            aria-label="Abrir plan de estudio"
          >
            <img src="/assets/planest.png" alt="" />
          </a>
        </nav>
      </header>
      <nav className="navegadorMobile" aria-label="Enlaces universitarios">
        {links.map(({ label, href }) => (
          <a key={label} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        ))}
      </nav>
    </>
  )
}

export default Header
