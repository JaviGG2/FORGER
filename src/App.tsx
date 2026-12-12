import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Banner from './components/Banner'
import Home from './pages/Home'
import Productos from './pages/Productos'
import ProductoTwin from './pages/ProductoTwin'
import ProductoGuru from './pages/ProductoGuru'
import ProductoBoss from './pages/ProductoBoss'
import Eventos from './pages/eventos/Eventos'
import EventoForgerLan from './pages/eventos/EventoForgerLive'
import ForgerGameShow26 from './pages/eventos/ForgerGameShow26'
import SistemaOperativo from './pages/SistemaOperativo'
import Musica from './pages/Musica'
import ScrollToTop from './components/ScrollToTop'

import './css/estilos.css'

const Carnet = lazy(() => import('./pages/Carnet'))

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/nominaciones" element={<ForgerGameShow26 />} />
        <Route path="/eventos/forger-game-show-26" element={<ForgerGameShow26 />} />
        <Route
          path="/carnet"
          element={
            <Suspense fallback={null}>
              <Carnet />
            </Suspense>
          }
        />
        <Route element={<Layout />}>
          <Route path="/" element={<><Banner /><Home /></>} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/productos/twin" element={<ProductoTwin />} />
          <Route path="/productos/guru" element={<ProductoGuru />} />
          <Route path="/productos/boss" element={<ProductoBoss />} />
          <Route path="/eventos" element={<Eventos />} />
          <Route path="/eventos/forger-live-25" element={<EventoForgerLan />} />
          <Route path="/sistema-operativo" element={<SistemaOperativo />} />
          <Route path="/musica" element={<Musica />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}