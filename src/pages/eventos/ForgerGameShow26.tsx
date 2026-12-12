import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FGS26, FGS26_CATEGORIES } from './fgs26Data'
import {
  checkNameAvailable,
  createAdminSession,
  createBallot,
  fetchBallots,
  fetchTrends,
  resetBallots,
  Fgs26ApiError,
} from '../../servicios/fgs26Api'
import type { StoredBallot, TrendDirection, TrendsSnapshot } from '../../servicios/fgs26Api'
import '../../css/ForgerGameShow26.css'

const CATEGORIES = FGS26_CATEGORIES
type Ballot = StoredBallot

type Screen = 'lobby' | 'voting' | 'confirmation'
type ModalState =
  | { kind: 'review' }
  | { kind: 'auth' }
  | { kind: 'organizer' }
  | { kind: 'reset'; count: number }

// Cuenta regresiva para activar nominaciones
// 12/19/2026 a las 1:00 AM (una semana para testing)
const COUNTDOWN_TARGET = new Date('2026-12-19T01:00:00Z').getTime()

const useCountdown = () => {
  const [remaining, setRemaining] = useState<number>(() => {
    const now = new Date().getTime()
    const diff = COUNTDOWN_TARGET - now
    return diff > 0 ? Math.ceil(diff / 1000) : 0
  })
  useEffect(() => {
    if (remaining <= 0) return
    const timer = setTimeout(() => setRemaining(prev => prev - 1), 1000)
    return () => clearTimeout(timer)
  }, [remaining])
  return remaining
}
interface ToastItem {
  id: number
  message: string
  leaving: boolean
}

const pad = (value: number, size = 2) => String(value).padStart(size, '0')

const initialOf = (title: string) => title.trim().charAt(0).toUpperCase() || '?'

const formatDate = (iso?: string) => {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso || ''))
  } catch {
    return iso || '—'
  }
}

function csvCell(value: unknown) {
  let string = String(value == null ? '' : value)
  if (/^[=+\-@\t\r]/.test(string)) string = `'${string}`
  return `"${string.replace(/"/g, '""')}"`
}

function dateStamp() {
  return new Date().toISOString().slice(0, 10)
}

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1200)
}

function exportBallotsCSV(ballots: Ballot[], showToast: (message: string) => void) {
  if (!ballots.length) {
    showToast('No hay papeletas para exportar.')
    return
  }

  const headers = [
    'Nombre o Gamertag',
    'Fecha (ISO)',
    'Nº de papeleta',
    'ID de papeleta',
    ...CATEGORIES.map((category) => category.name),
  ]
  const lines = [headers.map(csvCell).join(';')]

  ballots.forEach((ballot) => {
    const row = [
      ballot.name || '',
      ballot.createdAt || '',
      ballot.ballotNo ?? '',
      ballot.id || '',
      ...CATEGORIES.map((category) => ballot.votes?.[category.id] || 'Sin voto'),
    ]
    lines.push(row.map(csvCell).join(';'))
  })

  downloadFile(
    `forger-game-show-26-nominaciones-papeletas-${dateStamp()}.csv`,
    `\uFEFF${lines.join('\r\n')}`,
    'text/csv;charset=utf-8',
  )
  showToast('CSV exportado con todas las papeletas.')
}

function exportResultsJSON(ballots: Ballot[], showToast: (message: string) => void) {
  if (!ballots.length) {
    showToast('No hay papeletas para exportar.')
    return
  }

  const categories = CATEGORIES.map((category) => {
    const nominees = category.nominees.map((nominee) => ({
      title: nominee.title,
      studio: nominee.studio,
      votes: 0,
      percentage: 0,
    }))
    const indexByTitle = new Map(nominees.map((nominee, index) => [nominee.title, index]))

    ballots.forEach((ballot) => {
      const pick = ballot.votes?.[category.id]
      if (!pick) return
      const index = indexByTitle.get(pick)
      if (typeof index === 'number') nominees[index].votes += 1
    })

    const total = nominees.reduce((sum, nominee) => sum + nominee.votes, 0)
    nominees.forEach((nominee) => {
      nominee.percentage = total ? Math.round((nominee.votes / total) * 10000) / 100 : 0
    })

    return {
      id: category.id,
      name: category.name,
      totalVotes: total,
      participation: ballots.length ? Math.round((total / ballots.length) * 10000) / 100 : 0,
      nominees,
    }
  })

  const payload = {
    event: `${FGS26.name} · ${FGS26.subtitle} ${FGS26.edition}`,
    exportedAt: new Date().toISOString(),
    totalBallots: ballots.length,
    totalVotes: ballots.reduce((sum, ballot) => sum + Object.keys(ballot.votes || {}).length, 0),
    categories,
    ballots: ballots.map((ballot) => ({
      id: ballot.id,
      ballotNo: ballot.ballotNo,
      name: ballot.name,
      createdAt: ballot.createdAt,
      votes: ballot.votes,
    })),
  }

  downloadFile(
    `forger-game-show-26-nominaciones-resultados-${dateStamp()}.json`,
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8',
  )
  showToast('JSON exportado con el recuento y las papeletas.')
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="10" width="16" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

interface ModalProps {
  wide?: boolean
  focusKey: string
  onClose: () => void
  children: ReactNode
}

function Modal({ wide, focusKey, onClose, children }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.body.classList.add('fgs26-modal-open')

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return

      const modal = modalRef.current
      if (!modal) return
      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null)

      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('fgs26-modal-open')
      const opener = openerRef.current
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const modal = modalRef.current
      if (!modal) return
      const preferred = modal.querySelector<HTMLElement>('[data-autofocus], [autofocus]')
      if (preferred) preferred.focus({ preventScroll: true })
      else modal.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [focusKey])

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className={`modal${wide ? ' modal-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fgs26-modal-title"
        tabIndex={-1}
        ref={modalRef}
      >
        {children}
      </div>
    </div>
  )
}

interface ModalHeadProps {
  kicker: string
  title: string
  sub: string
  onClose: () => void
}

function ModalHead({ kicker, title, sub, onClose }: ModalHeadProps) {
  return (
    <div className="modal-head">
      <div>
        <p className="kicker">{kicker}</p>
        <h2 id="fgs26-modal-title">{title}</h2>
        <p className="modal-sub">{sub}</p>
      </div>
      <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
        ×
      </button>
    </div>
  )
}

interface OrganizerAuthProps {
  onSuccess: (token: string) => void
  onClose: () => void
}

function OrganizerAuth({ onSuccess, onClose }: OrganizerAuthProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!password.trim() || submitting) return

    setSubmitting(true)
    setError('')
    try {
      const session = await createAdminSession(password)
      onSuccess(session.token)
    } catch (caught) {
      setError(
        caught instanceof Fgs26ApiError
          ? caught.message
          : 'No se pudo iniciar sesión. Inténtalo de nuevo.',
      )
      setShakeKey((value) => value + 1)
      window.requestAnimationFrame(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <ModalHead
        kicker="Acceso restringido"
        title="Panel de organizador"
        sub="Introduce la clave del evento para ver el recuento y gestionar las votaciones."
        onClose={onClose}
      />
      <form
        key={shakeKey}
        className={`auth-form${error ? ' shake' : ''}`}
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="field">
          <label htmlFor="fgs26-organizer-password">Clave de organizador</label>
          <input
            id="fgs26-organizer-password"
            ref={inputRef}
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            data-autofocus
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (error) setError('')
            }}
            disabled={submitting}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby="fgs26-auth-error"
          />
          <p className="field-error" id="fgs26-auth-error" role="alert" hidden={!error}>
            {error}
          </p>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-gold" disabled={submitting} aria-busy={submitting}>
            {submitting ? 'Comprobando…' : 'Entrar'}
          </button>
        </div>
      </form>
      <p className="fine-print center">Acceso reservado al equipo del evento.</p>
    </>
  )
}

interface OrganizerPanelProps {
  token: string
  onClose: () => void
  onResetRequest: (count: number) => void
  onSessionExpired: () => void
  showToast: (message: string) => void
}

function OrganizerPanel({
  token,
  onClose,
  onResetRequest,
  onSessionExpired,
  showToast,
}: OrganizerPanelProps) {
  const [ballots, setBallots] = useState<Ballot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setBallots(await fetchBallots(token))
    } catch (caught) {
      if (caught instanceof Fgs26ApiError && caught.status === 401) {
        onSessionExpired()
        return
      }
      setError(
        caught instanceof Fgs26ApiError
          ? caught.message
          : 'No se pudieron cargar las papeletas.',
      )
    } finally {
      setLoading(false)
    }
  }, [onSessionExpired, token])

  useEffect(() => {
    void load()
  }, [load])

  const totalBallots = ballots.length
  const totalVotesCast = ballots.reduce(
    (sum, ballot) => sum + Object.keys(ballot.votes || {}).length,
    0,
  )
  const overallParticipation = totalBallots
    ? Math.round((totalVotesCast / (totalBallots * CATEGORIES.length)) * 100)
    : 0
  const lastDate = totalBallots
    ? formatDate(
        ballots.reduce(
          (latest, ballot) =>
            ballot.createdAt && ballot.createdAt > latest ? ballot.createdAt : latest,
          '',
        ),
      )
    : '—'

  const results = CATEGORIES.map((category) => {
    const counts = new Map<string, number>(
      category.nominees.map((nominee) => [nominee.title, 0]),
    )
    ballots.forEach((ballot) => {
      const pick = ballot.votes?.[category.id]
      if (pick && counts.has(pick)) counts.set(pick, (counts.get(pick) || 0) + 1)
    })
    const total = Array.from(counts.values()).reduce((sum, count) => sum + count, 0)
    return {
      category,
      counts,
      total,
      max: Math.max(0, ...Array.from(counts.values())),
    }
  })

  const stats: Array<{ label: string; value: string; small?: boolean }> = [
    { label: 'Papeletas', value: String(totalBallots) },
    { label: 'Votos emitidos', value: String(totalVotesCast) },
    { label: 'Participación media', value: `${overallParticipation}%` },
    { label: 'Última papeleta', value: lastDate, small: true },
  ]

  return (
    <>
      <ModalHead
        kicker="Gestión del evento"
        title="Panel de organizador"
        sub={`Recuento de ${FGS26.name} · ${FGS26.subtitle} · ${totalBallots} ${
          totalBallots === 1 ? 'papeleta registrada' : 'papeletas registradas'
        }`}
        onClose={onClose}
      />
      {loading ? (
        <div className="org-empty">
          <p>Cargando papeletas…</p>
          <p>Consultando el registro del evento.</p>
        </div>
      ) : error ? (
        <>
          <div className="danger-panel">{error}</div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cerrar
            </button>
            <button type="button" className="btn btn-gold" onClick={() => void load()}>
              Reintentar
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="org-stats">
            {stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <p className="stat-label">{stat.label}</p>
                <p className={`stat-value${stat.small ? ' is-small' : ''}`}>{stat.value}</p>
              </div>
            ))}
          </div>
          <div className="org-actions">
            <button type="button" className="btn btn-soft" onClick={() => void load()}>
              Actualizar
            </button>
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => exportBallotsCSV(ballots, showToast)}
              disabled={!totalBallots}
            >
              Exportar CSV
            </button>
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => exportResultsJSON(ballots, showToast)}
              disabled={!totalBallots}
            >
              Exportar JSON
            </button>
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={() => onResetRequest(totalBallots)}
              disabled={!totalBallots}
            >
              Reiniciar votaciones
            </button>
          </div>
          {totalBallots ? (
            <div className="results-grid">
              {results.map(({ category, counts, total, max }) => {
                const participation = totalBallots
                  ? Math.round((total / totalBallots) * 100)
                  : 0
                return (
                  <section className="result-card" key={category.id}>
                    <div className="result-head">
                      <h3>{category.name}</h3>
                      <span className="result-total">
                        {total} {total === 1 ? 'voto' : 'votos'} · {participation}% de papeletas
                      </span>
                    </div>
                    {total ? (
                      category.nominees.map((nominee) => {
                        const count = counts.get(nominee.title) || 0
                        const percent = total ? Math.round((count / total) * 100) : 0
                        const isTop = count > 0 && count === max
                        return (
                          <div
                            className={`result-row${isTop ? ' is-top' : ''}`}
                            key={nominee.title}
                          >
                            <div className="result-meta">
                              <span className="result-name">{nominee.title}</span>
                              <span className="result-count">
                                {count} · {percent}%
                              </span>
                            </div>
                            <div className="bar-track">
                              <div className="bar-fill" style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                        )
                      })
                    ) : (
                      <p className="result-empty">Aún no hay votos en esta categoría.</p>
                    )}
                  </section>
                )
              })}
            </div>
          ) : (
            <div className="org-empty">
              <p>No hay votaciones todavía.</p>
              <p>Cuando los participantes envíen su papeleta, los resultados aparecerán aquí.</p>
            </div>
          )}
          <p className="fine-print">
            Los votos se guardan en el registro central del evento. Exporta una copia al terminar
            cada sesión.
          </p>
        </>
      )}
    </>
  )
}

interface ResetConfirmProps {
  count: number
  busy: boolean
  onCancel: () => void
  onConfirm: () => void
  onClose: () => void
}

function ResetConfirm({ count, busy, onCancel, onConfirm, onClose }: ResetConfirmProps) {
  return (
    <>
      <ModalHead
        kicker="Zona de riesgo"
        title="¿Reiniciar las votaciones?"
        sub={`Se eliminarán permanentemente ${count} ${
          count === 1 ? 'papeleta registrada' : 'papeletas registradas'
        } en el servidor del evento.`}
        onClose={onClose}
      />
      <div className="danger-panel">
        Esta acción no se puede deshacer. Si necesitas conservar los resultados, expórtalos antes de
        continuar.
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
          Cancelar
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy} aria-busy={busy}>
          {busy ? 'Borrando…' : 'Sí, borrar todo'}
        </button>
      </div>
    </>
  )
}

const TREND_POLL_MS = 15000

const TREND_META: Record<TrendDirection, { symbol: string; label: string }> = {
  up: { symbol: '↑', label: 'Subiendo' },
  down: { symbol: '↓', label: 'Bajando' },
  flat: { symbol: '—', label: 'Estable' },
}

function TrendBadge({ trend }: { trend: TrendDirection }) {
  const meta = TREND_META[trend]
  return (
    <span
      className={`trend-badge is-${trend}`}
      title={meta.label}
      aria-label={`Tendencia: ${meta.label}`}
    >
      <span className="trend-symbol" aria-hidden="true">
        {meta.symbol}
      </span>
      <span className="trend-label">{meta.label}</span>
    </span>
  )
}

function TrendsSection() {
  const [snapshot, setSnapshot] = useState<TrendsSnapshot | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [lastSync, setLastSync] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    let controller: AbortController | null = null

    const load = async () => {
      if (document.visibilityState !== 'visible') return
      controller?.abort()
      controller = new AbortController()
      try {
        const data = await fetchTrends(controller.signal)
        if (cancelled) return
        setSnapshot(data)
        setStatus('ready')
        setLastSync(Date.now())
      } catch (error) {
        if (cancelled) return
        if (error instanceof DOMException && error.name === 'AbortError') return
        setStatus((current) => (current === 'ready' ? 'ready' : 'error'))
      }
    }

    void load()
    const interval = window.setInterval(() => void load(), TREND_POLL_MS)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void load()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      window.clearInterval(interval)
      controller?.abort()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const index: Record<string, Record<string, TrendDirection>> = {}
  if (snapshot) {
    for (const category of snapshot.categories) {
      const nominees: Record<string, TrendDirection> = {}
      for (const nominee of category.nominees) {
        nominees[nominee.title] = nominee.trend
      }
      index[category.id] = nominees
    }
  }

  const enoughData = snapshot ? snapshot.totalBallots >= snapshot.minBallots : false
  const updatedLabel =
    lastSync !== null
      ? new Date(lastSync).toLocaleTimeString('es', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      : null

  return (
    <section className="trends" aria-labelledby="fgs26-trends-title">
      <div className="trends-head">
        <div className="trends-heading">
          <p className="kicker">Resultados en vivo</p>
          <h2 className="trends-title" id="fgs26-trends-title">
            Tendencias de la votación
          </h2>
          <p className="trends-sub">
            Estimación según los votos más recientes. Sin cifras por juego.
          </p>
        </div>
        <div className="trends-status" aria-live="polite">
          <span
            className={`trends-live${status === 'ready' ? ' is-live' : ''}`}
            aria-hidden="true"
          />
          <span>
            {status === 'error'
              ? 'Sin conexión'
              : updatedLabel
                ? `Actualizado ${updatedLabel}`
                : 'Actualizando…'}
          </span>
        </div>
      </div>

      <div className="trends-legend" aria-label="Leyenda de tendencias">
        <TrendBadge trend="up" />
        <TrendBadge trend="down" />
        <TrendBadge trend="flat" />
      </div>

      {!snapshot && status === 'loading' && (
        <p className="trends-empty">Cargando tendencias…</p>
      )}
      {!snapshot && status === 'error' && (
        <p className="trends-empty">No se pudieron cargar las tendencias.</p>
      )}
      {snapshot && !enoughData && (
        <p className="trends-empty">
          Aún no hay suficientes papeletas para estimar tendencias.
        </p>
      )}
      {snapshot && enoughData && (
        <div className="trends-grid">
          {CATEGORIES.map((category) => {
            const categoryTrends = index[category.id] ?? {}
            return (
              <section className="trends-card" key={category.id}>
                <div className="trends-card-head">
                  <h3>{category.name}</h3>
                </div>
                <ul className="trends-list">
                  {category.nominees.map((nominee) => {
                    const trend = categoryTrends[nominee.title] ?? 'flat'
                    return (
                      <li className="trends-row" key={nominee.title}>
                        <span className="trends-name">{nominee.title}</span>
                        <TrendBadge trend={trend} />
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      )}

      {snapshot && snapshot.totalBallots > 0 && (
        <p className="trends-foot">
          Basado en {snapshot.totalBallots}{' '}
          {snapshot.totalBallots === 1 ? 'papeleta' : 'papeletas'} registradas.
        </p>
      )}
    </section>
  )
}

export default function ForgerGameShow26() {
  const [screen, setScreen] = useState<Screen>('lobby')
  const [name, setName] = useState('')
  const [nameInput, setNameInput] = useState('')
  const [nameError, setNameError] = useState('')
  const [votes, setVotes] = useState<Record<string, string>>({})
  const [current, setCurrent] = useState(0)
  const [modal, setModal] = useState<ModalState | null>(null)
  const [lastBallot, setLastBallot] = useState<Ballot | null>(null)
  const [adminToken, setAdminToken] = useState<string | null>(null)
  const [checkingName, setCheckingName] = useState(false)
  const [submittingBallot, setSubmittingBallot] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const topStackRef = useRef<HTMLDivElement>(null)
  const categoryPanelRef = useRef<HTMLElement>(null)
  const categoryHeadingRef = useRef<HTMLHeadingElement>(null)
  const categoryNavRef = useRef<HTMLElement>(null)
  const voterInputRef = useRef<HTMLInputElement>(null)
  const confirmCardRef = useRef<HTMLDivElement>(null)
  const toastSeq = useRef(0)
  const toastTimers = useRef<number[]>([])

  const total = CATEGORIES.length
  const votedCount = Object.keys(votes).length
  const percent = total ? (votedCount / total) * 100 : 0
  const activeCategory = CATEGORIES[current]
  const activePick = activeCategory ? votes[activeCategory.id] : undefined
  const isLast = current === total - 1

  const closeModal = useCallback(() => setModal(null), [])

  const showToast = useCallback((message: string) => {
    const id = ++toastSeq.current
    setToasts((list) => [...list, { id, message, leaving: false }])
    const leaveTimer = window.setTimeout(() => {
      setToasts((list) =>
        list.map((item) => (item.id === id ? { ...item, leaving: true } : item)),
      )
    }, 2500)
    const removeTimer = window.setTimeout(() => {
      setToasts((list) => list.filter((item) => item.id !== id))
    }, 2800)
    toastTimers.current.push(leaveTimer, removeTimer)
  }, [])

  useEffect(() => {
    return () => {
      toastTimers.current.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  useEffect(() => {
    const previousTitle = document.title
    document.title = `${FGS26.name} · ${FGS26.subtitle}`
    return () => {
      document.title = previousTitle
    }
  }, [])

  useEffect(() => {
    if (screen === 'confirmation') {
      const frame = window.requestAnimationFrame(() =>
        confirmCardRef.current?.focus({ preventScroll: true }),
      )
      return () => window.cancelAnimationFrame(frame)
    }
    if (screen === 'voting') {
      const frame = window.requestAnimationFrame(() =>
        categoryHeadingRef.current?.focus({ preventScroll: true }),
      )
      return () => window.cancelAnimationFrame(frame)
    }
    return undefined
  }, [screen])

  useEffect(() => {
    if (screen !== 'voting') return
    const nav = categoryNavRef.current
    if (!nav) return
    const active = nav.querySelector<HTMLElement>('.cat-item.is-active')
    if (!active) return

    const navRect = nav.getBoundingClientRect()
    const activeRect = active.getBoundingClientRect()
    const horizontal = window.getComputedStyle(nav).flexDirection === 'row'

    if (horizontal) {
      if (activeRect.left < navRect.left) {
        nav.scrollLeft -= navRect.left - activeRect.left + 14
      } else if (activeRect.right > navRect.right) {
        nav.scrollLeft += activeRect.right - navRect.right + 14
      }
    } else if (activeRect.top < navRect.top) {
      nav.scrollTop -= navRect.top - activeRect.top + 8
    } else if (activeRect.bottom > navRect.bottom) {
      nav.scrollTop += activeRect.bottom - navRect.bottom + 8
    }
  }, [current, screen])

  const goTo = useCallback((index: number) => {
    if (index < 0 || index >= CATEGORIES.length) return
    setCurrent(index)
    window.requestAnimationFrame(() => {
      const panel = categoryPanelRef.current
      if (!panel) return
      const topOffset = (topStackRef.current?.offsetHeight || 0) + 14
      const target = window.scrollY + panel.getBoundingClientRect().top - topOffset
      window.scrollTo({
        top: Math.max(0, target),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      })
    })
  }, [])

  const openReview = useCallback(() => {
    if (votedCount === 0) {
      showToast('Selecciona al menos un nominado antes de enviar tu voto.')
      return
    }
    setModal({ kind: 'review' })
  }, [showToast, votedCount])

  const submitBallot = useCallback(async () => {
    if (votedCount === 0 || submittingBallot) return

    setSubmittingBallot(true)
    try {
      const ballot = await createBallot(name, votes)
      setLastBallot(ballot)
      setModal(null)
      setScreen('confirmation')
      window.scrollTo({ top: 0, behavior: 'auto' })
    } catch (caught) {
      if (caught instanceof Fgs26ApiError && caught.code === 'NAME_TAKEN') {
        setModal(null)
        setScreen('lobby')
        setNameError(caught.message)
        window.setTimeout(() => voterInputRef.current?.focus(), 60)
        return
      }
      showToast(
        caught instanceof Fgs26ApiError
          ? caught.message
          : 'No se pudo registrar tu voto. Inténtalo de nuevo.',
      )
    } finally {
      setSubmittingBallot(false)
    }
  }, [name, showToast, submittingBallot, votedCount, votes])

  const handleStart = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (checkingName) return

    const clean = nameInput.trim().replace(/\s+/g, ' ')

    if (clean.length < 2) {
      setNameError('Escribe un nombre de al menos 2 caracteres.')
      voterInputRef.current?.focus()
      return
    }
    if (clean.length > 32) {
      setNameError('El nombre no puede superar los 32 caracteres.')
      voterInputRef.current?.focus()
      return
    }

    setCheckingName(true)
    setNameError('')
    try {
      const available = await checkNameAvailable(clean)
      if (!available) {
        setNameError('Ese nombre ya tiene una papeleta registrada. Usa otro nombre o gamertag.')
        voterInputRef.current?.focus()
        return
      }
      setName(clean)
      setVotes({})
      setCurrent(0)
      setScreen('voting')
      setModal(null)
      window.scrollTo({ top: 0, behavior: 'auto' })
    } catch (caught) {
      setNameError(
        caught instanceof Fgs26ApiError
          ? caught.message
          : 'No se pudo comprobar el nombre. Inténtalo de nuevo.',
      )
      voterInputRef.current?.focus()
    } finally {
      setCheckingName(false)
    }
  }

  const selectNominee = (nominee: string) => {
    if (!activeCategory) return
    setVotes((currentVotes) => {
      const nextVotes = { ...currentVotes }
      if (nextVotes[activeCategory.id] === nominee) delete nextVotes[activeCategory.id]
      else nextVotes[activeCategory.id] = nominee
      return nextVotes
    })
  }

  const resetToLobby = useCallback(() => {
    setName('')
    setNameInput('')
    setNameError('')
    setVotes({})
    setCurrent(0)
    setLastBallot(null)
    setModal(null)
    setScreen('lobby')
    window.scrollTo({ top: 0, behavior: 'auto' })
    window.setTimeout(() => voterInputRef.current?.focus({ preventScroll: true }), 60)
  }, [])

  const handleSessionExpired = useCallback(() => {
    setAdminToken(null)
    setModal({ kind: 'auth' })
    showToast('La sesión del organizador ha caducado. Vuelve a introducir la clave.')
  }, [showToast])

  const handleAuthSuccess = useCallback((token: string) => {
    setAdminToken(token)
    setModal({ kind: 'organizer' })
  }, [])

  const remainingSeconds = useCountdown()

  const formatSeconds = (s: number) => {
    const hrs = Math.floor(s / 3600)
    const mins = Math.floor((s % 3600) / 60)
    const secs = s % 60
    return `${hrs > 0 ? hrs + 'h ' : ''}${mins > 0 ? mins + 'm ' : ''}${secs}s`
  }

  // Auto-activar nominaciones cuando la cuenta regresiva llegue a 0
  useEffect(() => {
    if (remainingSeconds <= 0) {
      setScreen('voting')
    }
  }, [remainingSeconds, setScreen])

  const handleResetVotes = useCallback(async () => {
    if (!adminToken || resetting) return

    setResetting(true)
    if (!adminToken || resetting) return

    setResetting(true)
    try {
      const { deleted } = await resetBallots(adminToken)
      setModal(null)
      showToast(
        `Votaciones reiniciadas. Se eliminaron ${deleted} ${
          deleted === 1 ? 'papeleta' : 'papeletas'
        }.`,
      )
    } catch (caught) {
      if (caught instanceof Fgs26ApiError && caught.status === 401) {
        handleSessionExpired()
        return
      }
      showToast(
        caught instanceof Fgs26ApiError
          ? caught.message
          : 'No se pudieron reiniciar las votaciones.',
      )
    } finally {
      setResetting(false)
    }
  }, [adminToken, handleSessionExpired, resetting, showToast])

  useEffect(() => {
    if (screen !== 'voting' || modal) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const active = document.activeElement
      if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return
      event.preventDefault()
      goTo(current + (event.key === 'ArrowRight' ? 1 : -1))
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [current, goTo, modal, screen])

  const picks =
    lastBallot && screen === 'confirmation'
      ? CATEGORIES.flatMap((category, index) => {
          const pick = lastBallot.votes[category.id]
          return pick ? [{ category, index, pick }] : []
        })
      : []
  const skipped = total - picks.length

  return (
    <div className="fgs26">
      {screen === 'lobby' && (
        <main className="screen lobby">
          <div className="lobby-shell">
            <div className="fgs26-pagebar">
              <Link to="/" className="fgs26-back">
                <span aria-hidden="true">←</span> Volver a Forger
              </Link>
              <span className="fgs26-pagebar-label">
                {FGS26.name} · {FGS26.subtitle}
              </span>
            </div>

            <div className="lobby-grid">
              <div className="lobby-copy">
                <p className="kicker lobby-kicker">
                  Votación del público · {FGS26.subtitle} {FGS26.edition}
                </p>
                <h1 className="hero-title">
                  <img
                    src="/img/fgs.png"
                    alt={`${FGS26.name} · ${FGS26.subtitle} ${FGS26.edition}`}
                    className="hero-logo"
                  />
                </h1>
                <div className="hero-edition">
                  {FGS26.subtitle} · {FGS26.edition}
                </div>
                <div className="ornament" aria-hidden="true">
                  <span />
                  <i />
                  <span />
                </div>
                <p className="lobby-lede">
                  La noche en la que la comunidad de Forger celebra los videojuegos que marcaron el
                  año. Tú decides quién se lleva el reconocimiento. Recorre las categorías a tu
                  ritmo y vota solo en las que quieras.
                </p>
                <ul className="lobby-perks">
                  <li>
                    <span>01</span> <b>{total} categorías</b> · un único voto por categoría.
                  </li>
                  <li>
                    <span>02</span> Puedes omitir categorías y desmarcar tu elección cuando quieras.
                  </li>
                  <li>
                    <span>03</span> Al terminar recibirás un resumen de tu papeleta.
                  </li>
                </ul>
                <div className="lobby-countdown">
                  <span>Activación: </span>{remainingSeconds > 0 ? (
                    <span>{formatSeconds(remainingSeconds)}</span>
                  ) : (
                    <span style={{ color: 'var(--fgs-green)' }}>¡YA ESTÁN ACTIVAS!</span>
                  )}
                </div>
              </div>

              <form className="entry-card" onSubmit={handleStart} noValidate>
                <p className="kicker">Tu papeleta FGS26</p>
                <h2 className="entry-title">¿Quién vota esta noche?</h2>
                <p className="entry-desc">
                  Introduce tu nombre o gamertag. Quedará asociado a tu voto en el registro del
                  evento.
                </p>
                <div className="field">
                  <label htmlFor="fgs26-voter">Nombre o Gamertag</label>
                  <input
                    id="fgs26-voter"
                    ref={voterInputRef}
                    name="voter"
                    type="text"
                    maxLength={32}
                    placeholder="Ej. PlayerOne"
                    autoComplete="nickname"
                    value={nameInput}
                    disabled={checkingName}
                    onChange={(event) => {
                      setNameInput(event.target.value)
                      if (nameError && event.target.value.trim().length >= 2) {
                        setNameError('')
                      }
                    }}
                    aria-describedby="fgs26-name-error"
                    aria-invalid={nameError ? 'true' : undefined}
                  />
                  <p
                    className="field-error"
                    id="fgs26-name-error"
                    role="alert"
                    hidden={!nameError}
                  >
                    {nameError}
                  </p>
                </div>
                <button
                  className="btn btn-gold btn-block"
                  type="submit"
                  disabled={checkingName}
                  aria-busy={checkingName}
                >
                  {checkingName ? 'Comprobando nombre…' : 'Comenzar a votar'}{' '}
                  {!checkingName && <span aria-hidden="true">→</span>}
                </button>
                <p className="fine-print">
                  Al enviar tu papeleta, tu nombre y tus selecciones se guardarán en el registro
                  central del evento para el recuento de {FGS26.name}. Solo se admite un voto por
                  nombre.
                </p>
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => setModal({ kind: 'auth' })}
                >
                  Acceso de organizador
                </button>
              </form>
            </div>

            <TrendsSection />
          </div>
        </main>
      )}

      {screen === 'voting' && (
        <>
          <div className="top-stack" ref={topStackRef}>
            <div className="progress-shell">
              <div className="progress-meta">
                <span>Progreso de votación</span>
                <span>
                  {votedCount} / {total} categorías
                </span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="Progreso de votación"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={votedCount}
              >
                <div className="progress-fill" style={{ width: `${percent}%` }} />
              </div>
            </div>
            <header className="app-header">
              <Link to="/" className="brand" title="Volver a Forger">
                <img src="/img/fgs.png" alt="Forger Game Show 26" className="brand-logo" />
                <span className="brand-year">26</span>
              </Link>
              <div className="header-actions">
                <span className="voter-chip">
                  <span className="chip-label">Votante</span> <strong>{name}</strong>
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setModal({ kind: 'auth' })}
                  aria-label="Panel de organizador"
                  title="Panel de organizador"
                >
                  <LockIcon />
                  <span>Organizador</span>
                </button>
              </div>
            </header>
          </div>

          <main className="screen voting">
            <div className="voting-layout">
              <aside className="sidebar">
                <div className="side-head">
                  <p className="side-title">Categorías</p>
                  <span className="side-count">
                    {votedCount}/{total}
                  </span>
                </div>
                <nav
                  className="category-nav"
                  ref={categoryNavRef}
                  aria-label="Categorías de la votación"
                >
                  {CATEGORIES.map((category, index) => {
                    const hasVote = Boolean(votes[category.id])
                    const isActive = index === current
                    return (
                      <button
                        key={category.id}
                        type="button"
                        className={`cat-item${isActive ? ' is-active' : ''}${
                          hasVote ? ' is-voted' : ''
                        }`}
                        title={category.name}
                        aria-current={isActive ? 'step' : undefined}
                        onClick={() => goTo(index)}
                      >
                        <span className="cat-num">{pad(index + 1)}</span>
                        <span className="cat-name">{category.name}</span>
                        <span className="cat-status" aria-hidden="true">
                          {hasVote ? <CheckIcon /> : <span className="dot" />}
                        </span>
                      </button>
                    )
                  })}
                </nav>
                <div className="side-footer">
                  <button type="button" className="btn btn-gold btn-block" onClick={openReview}>
                    Revisar y enviar voto
                  </button>
                  <p className="side-note">
                    Solo se enviarán las categorías en las que hayas votado.
                  </p>
                </div>
              </aside>

              <section className="content" aria-live="polite" ref={categoryPanelRef}>
                {activeCategory && (
                  <>
                    <header className="category-head" key={`head-${activeCategory.id}`}>
                      <p className="eyebrow">
                        Categoría {pad(current + 1)}
                        <span className="eyebrow-sep">/</span>
                        {pad(total)}
                      </p>
                      <h2 className="category-title" ref={categoryHeadingRef} tabIndex={-1}>
                        {activeCategory.name}
                      </h2>
                      <p className="category-desc">{activeCategory.desc}</p>
                    </header>

                    <div
                      className="nominee-grid"
                      key={`grid-${activeCategory.id}`}
                      role="group"
                      aria-label={activeCategory.name}
                    >
                      {activeCategory.nominees.map((nominee, index) => {
                        const selected = activePick === nominee.title
                        return (
                          <button
                            key={nominee.title}
                            type="button"
                            className={`nominee art-${(index % 6) + 1}${
                              selected ? ' is-selected' : ''
                            }`}
                            aria-pressed={selected}
                            style={{ '--i': index } as CSSProperties}
                            onClick={() => selectNominee(nominee.title)}
                          >
                            <span className="nominee-art">
                              <span className="nominee-initial" aria-hidden="true">
                                {initialOf(nominee.title)}
                              </span>
                              <span className="nominee-index">{pad(index + 1)}</span>
                              {nominee.imagen && (
                                <img
                                  src={nominee.imagen}
                                  alt={nominee.title}
                                  className="nominee-image"
                                />
                              )}
                              <span className="nominee-check" aria-hidden="true">
                                <CheckIcon />
                              </span>
                            </span>
                            <span className="nominee-body">
                              <span className="nominee-title">{nominee.title}</span>
                              <span className="nominee-studio">{nominee.studio}</span>
                            </span>
                          </button>
                        )
                      })}
                    </div>

                    <p className="vote-hint">
                      <span className="hint-mark" aria-hidden="true">
                        {activePick ? <CheckIcon /> : <i />}
                      </span>
                      <span>
                        {activePick
                          ? 'Voto registrado. Pulsa la tarjeta de nuevo para quitarlo.'
                          : 'Elige un nominado. También puedes continuar sin votar esta categoría.'}
                      </span>
                    </p>
                  </>
                )}

                <div className="nav-actions">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={current === 0}
                    onClick={() => goTo(current - 1)}
                  >
                    <span aria-hidden="true">←</span> Anterior
                  </button>
                  <span className="step-indicator">
                    {pad(current + 1)} / {pad(total)}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      if (isLast) openReview()
                      else goTo(current + 1)
                    }}
                  >
                    {isLast ? 'Revisar voto' : 'Siguiente'}{' '}
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-gold btn-block submit-mobile"
                  onClick={openReview}
                >
                  Revisar y enviar voto
                </button>
              </section>
            </div>
          </main>
        </>
      )}

      {screen === 'confirmation' && lastBallot && (
        <main className="screen confirmation">
          <div className="confirm-card" ref={confirmCardRef} tabIndex={-1}>
            <img
              src="/img/fgs.png"
              alt={`${FGS26.name} · ${FGS26.subtitle} ${FGS26.edition}`}
              className="confirm-logo"
            />
            <div className="seal" aria-hidden="true">
              <CheckIcon />
            </div>
            <p className="kicker">
              {FGS26.name} · {FGS26.subtitle}
            </p>
            <h1 className="confirm-title">Voto registrado</h1>
            <p className="confirm-sub">
              Gracias, <strong>{lastBallot.name}</strong>. Tu papeleta{' '}
              <span className="mono">#{pad(lastBallot?.ballotNo ?? 0, 4)}</span> se ha guardado correctamente.
            </p>
            <div className="confirm-meta">
              <span>
                Fecha <strong>{formatDate(lastBallot.createdAt)}</strong>
              </span>
              <span>
                Votos emitidos{' '}
                <strong>
                  {picks.length} de {total}
                </strong>
              </span>
            </div>
            {picks.length > 0 && (
              <div className="confirm-summary">
                {picks.map(({ category, index, pick }) => (
                  <div className="summary-item" key={category.id}>
                    <p className="summary-cat">
                      {pad(index + 1)} · {category.name}
                    </p>
                    <p className="summary-val">{pick}</p>
                  </div>
                ))}
              </div>
            )}
            <p className="fine-print center">
              {skipped
                ? `No votaste en ${skipped} ${
                    skipped === 1 ? 'categoría' : 'categorías'
                  }. Tu papeleta sigue siendo válida.`
                : 'Votaste en todas las categorías. ¡Gracias por participar!'}
            </p>
            <div className="confirm-actions">
              <button type="button" className="btn btn-gold" onClick={resetToLobby}>
                Nueva votación
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setModal({ kind: 'auth' })}
              >
                Panel de organizador
              </button>
              <Link to="/" className="btn btn-ghost">
                Volver a Forger
              </Link>
            </div>
          </div>
        </main>
      )}

      {modal && (
        <Modal
          wide={modal.kind === 'organizer'}
          focusKey={modal.kind}
          onClose={closeModal}
        >
          {modal.kind === 'review' && (
            <>
              <ModalHead
                kicker="Paso final"
                title="Revisa tu papeleta"
                sub={`${name} · ${votedCount} de ${total} categorías`}
                onClose={closeModal}
              />
              <div className="review-list">
                {CATEGORIES.map((category, index) => {
                  const pick = votes[category.id]
                  return (
                    <button
                      type="button"
                      className="review-row"
                      key={category.id}
                      onClick={() => {
                        closeModal()
                        goTo(index)
                      }}
                    >
                      <span>
                        <span className="rr-cat">
                          {pad(index + 1)} · {category.name}
                        </span>
                        <span className={`rr-val${pick ? '' : ' is-empty'}`}>
                          {pick || 'Sin voto'}
                        </span>
                      </span>
                      <span className="review-edit">{pick ? 'Editar' : 'Votar'}</span>
                    </button>
                  )
                })}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={closeModal}>
                  Volver a editar
                </button>
                <button type="button" className="btn btn-gold" onClick={submitBallot}>
                  Emitir voto definitivo
                </button>
              </div>
              <p className="fine-print center">
                Una vez enviada, la papeleta queda registrada en este navegador.
              </p>
            </>
          )}

          {modal.kind === 'auth' && (
            <OrganizerAuth
              onSuccess={handleAuthSuccess}
              onClose={closeModal}
            />
          )}

          {modal.kind === 'organizer' && (
            <OrganizerPanel
              onClose={closeModal}
              onResetRequest={(count) => setModal({ kind: 'reset', count })}
              token={adminToken || ''}
              onSessionExpired={handleSessionExpired}
              showToast={showToast}
            />
          )}

          {modal.kind === 'reset' && (
            <ResetConfirm
              count={modal.count || 0}
              busy={resetting}
              onCancel={() => setModal({ kind: 'organizer' })}
              onConfirm={handleResetVotes}
              onClose={closeModal}
            />
          )}
        </Modal>
      )}

      <div className="toast-root" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast${toast.leaving ? ' is-leaving' : ''}`}>
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  )
}
