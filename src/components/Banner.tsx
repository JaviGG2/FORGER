import { Link } from 'react-router-dom'
import '../css/Banner.css'

export default function Banner() {
    return (
    <>
        <Link className="banner-wrap" to="/eventos/forger-game-show-26">
            <video src="/videos/fgs26.mp4" autoPlay muted loop playsInline />
        </Link>
        <Link className="banner-subtitulo" to="/eventos/forger-game-show-26">Muy Pronto, FORGER GAME SHOW 2026</Link>
        {/* <Link className="btn-music" to="/musica">Escuchar</Link> */}
    </>
    )
}
