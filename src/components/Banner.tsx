import { Link } from 'react-router-dom'
import '../css/Banner.css'

export default function Banner() {
    return (
    <>
        <Link className="banner-wrap" to="/musica">
            <video src="/videos/fgs26.mp4" autoPlay muted loop playsInline />
        </Link>
        <Link className="banner-subtitulo" to="/musica">Escucha tu música favorita en cualquier lugar</Link>
        {/* <Link className="btn-music" to="/musica">Escuchar</Link> */}
    </>
    )
}
