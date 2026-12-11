import { Link } from 'react-router-dom'
import { productos } from '../datos.js'
import '../css/Home.css'

const rutaPorId: Record<string, string> = {
  TWIN: 'twin',
  GURUIBAMI: 'guru',
  BOSS: 'boss',
}

export default function Home() {
  const destacados = productos.slice(0, 3)

  return (
    <>
      <section className="seccion seccion-nominaciones">
        <div className="contenedor">
          <Link className="nominaciones-cta" to="/eventos/forger-game-show-26">
            <div>
              <p className="nominaciones-kicker">Forger Game Show 26</p>
              <h2 className="nominaciones-title">Nominaciones</h2>
              <p className="nominaciones-desc">
                La votación del público ya está abierta. Elige a los mejores del año.
              </p>
            </div>
            <span className="nominaciones-action">
              Votar ahora <span aria-hidden="true">→</span>
            </span>
          </Link>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <h2 className="seccion-titulo">Productos mas Destacados</h2>
          <div className="grid-productos">
            {destacados.map(p => (
              <Link key={p.id} to={`/productos/${rutaPorId[p.id]}`} className="card">
                <img className="card-img" src={p.imagen} alt={p.nombre} />
                <h3 className="card-nombre">{p.nombre}</h3>
                <p className="card-precio">{p.precio}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}