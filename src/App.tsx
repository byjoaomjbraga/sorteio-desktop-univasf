import { Minus, Square, Maximize2, X, Shuffle, RotateCcw, Hash, ChevronRight, Settings, CheckCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import './App.css'
import songAudio from './assets/song.mp3'
import selectAudio from './assets/select.mp3'
import logoImg from './assets/logo.png'
import { useSorteio } from './hooks/useSorteio'

declare global {
  interface Window {
    electronAPI?: {
      close: () => void
      maximize: () => void
      minimize: () => void
      isMaximized: () => Promise<boolean>
      onMaximizeChange: (callback: (isMaximized: boolean) => void) => () => void
    }
  }
}

function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!window.electronAPI?.onMaximizeChange) return
    const unsub = window.electronAPI.onMaximizeChange(setIsMaximized)
    window.electronAPI.isMaximized?.().then(setIsMaximized).catch(() => {})
    return unsub
  }, [])

  return (
    <div className="titlebar">
      <div className="titlebar-drag">
        <motion.div
          className="titlebar-brand"
          initial={reduceMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.35 }}
        >
          <img src={logoImg} alt="UNIVASF" className="titlebar-logo" />
          <span>Sorteio UNIVASF</span>
        </motion.div>
      </div>
      <div className="titlebar-controls">
        <button className="titlebar-btn" onClick={() => window.electronAPI?.minimize()} aria-label="Minimizar">
          <Minus size={14} />
        </button>
        <button className="titlebar-btn" onClick={() => window.electronAPI?.maximize()} aria-label={isMaximized ? 'Restaurar' : 'Maximizar'}>
          {isMaximized ? <Maximize2 size={13} /> : <Square size={12} />}
        </button>
        <button className="titlebar-btn titlebar-close" onClick={() => window.electronAPI?.close()} aria-label="Fechar">
          <X size={15} />
        </button>
      </div>
    </div>
  )
}

function RangeModal({ open, onClose, value, onChange, disabled }: {
  open: boolean
  onClose: () => void
  value: number
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  disabled: boolean
}) {
  const [draft, setDraft] = useState(value ? String(value) : '')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setDraft(value ? String(value) : '')
      inputRef.current?.focus()
    }
  }, [open, value])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') onClose()
  }

  const handleDraftChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    setDraft(next)

    if (next === '') return
    const parsed = Number(next)
    if (Number.isInteger(parsed) && parsed >= 2 && parsed <= 10000) {
      onChange(event)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-overlay"
          onClick={onClose}
          onKeyDown={handleKeyDown}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="modal-container"
            role="dialog"
            aria-modal="true"
            aria-labelledby="range-modal-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.92, y: 18, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.96, y: 10, filter: 'blur(5px)' }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          >
              <div className="modal-header">
                <div className="modal-heading">
                  <span className="modal-eyebrow">Sorteio</span>
                  <span className="modal-title" id="range-modal-title">Configurar números</span>
                </div>
                <motion.button
                  className="modal-close"
                  onClick={onClose}
                  aria-label="Fechar"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <X size={15} />
                </motion.button>
              </div>
              <div className="modal-body">
                <label className="modal-label" htmlFor="range-value">Quantidade de números</label>
                <div className="range-field">
                  <Settings size={18} />
                  <input
                    ref={inputRef}
                    id="range-value"
                    type="number"
                    className="range-input"
                    value={draft}
                    onChange={handleDraftChange}
                    disabled={disabled}
                    min={2}
                    max={10000}
                    placeholder="48"
                    aria-describedby="range-hint"
                  />
                </div>
                <span className="modal-hint" id="range-hint">
                  Intervalo disponível: 2 até {value}
                </span>
              </div>
              <div className="modal-footer">
                <motion.button
                  className="btn btn-secondary modal-confirm"
                  onClick={onClose}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                >
                  Concluir
                </motion.button>
              </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function NumberTrend({ value, className = '' }: { value: number | null; className?: string }) {
  const reduceMotion = useReducedMotion()
  const digits = value === null ? [] : String(value).split('')

  if (digits.length === 0) {
    return <Hash size={64} strokeWidth={1.5} color="#dee2e6" />
  }

  return (
    <div className={`number-trend ${className}`} aria-label={String(value)}>
      {digits.map((digit, column) => (
        <span className="number-trend-column" key={column}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              className="number-trend-digit"
              key={`${column}-${digit}`}
              initial={reduceMotion ? false : { y: '110%', opacity: 0, filter: 'blur(7px)' }}
              animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
              exit={reduceMotion ? undefined : { y: '-110%', opacity: 0, filter: 'blur(5px)' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </div>
  )
}

function App() {
  const reduceMotion = useReducedMotion()
  const audioRef = useRef<HTMLAudioElement>(null)
  const selectAudioRef = useRef<HTMLAudioElement>(null)
  const [slotKey, setSlotKey] = useState(0)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isRangeOpen, setIsRangeOpen] = useState(false)

  const {
    state,
    setMax,
    startDraw,
    resetDraw,
    totalNumbers,
    canDraw,
  } = useSorteio()

  const { drawnNumbers, currentNumber, isSpinning, isFinished, max } = state
  const handleReset = () => {
    setCurrentIndex(0)
    resetDraw()
  }

  const isAtEnd = isFinished && !isSpinning && currentIndex >= drawnNumbers.length && drawnNumbers.length > 0

  useEffect(() => {
    if (audioRef.current) {
      if (isSpinning) {
        audioRef.current.volume = 0.4
        audioRef.current.play().catch(() => {})
      } else {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
    }
  }, [isSpinning])

  useEffect(() => {
    if (audioRef.current && isFinished) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      setCurrentIndex(0)
    }
  }, [isFinished])

  useEffect(() => {
    const a = audioRef.current
    const b = selectAudioRef.current
    return () => { a?.pause(); b?.pause() }
  }, [])

  useEffect(() => {
    if (currentNumber !== null) {
      setSlotKey((k) => k + 1)
    }
  }, [currentNumber])

  const handleSelectionSound = () => {
    if (selectAudioRef.current) {
      selectAudioRef.current.currentTime = 0
      selectAudioRef.current.volume = 0.5
      selectAudioRef.current.play().catch(() => {})
    }
  }

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    if (v === '') return
    const n = parseInt(v, 10)
    if (!isNaN(n) && n >= 2 && n <= 10000) setMax(n)
  }

  return (
    <motion.div
      className="app"
      initial={reduceMotion ? false : { opacity: 0, scale: 0.985, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <audio ref={audioRef} src={songAudio} loop preload="auto" />
      <audio ref={selectAudioRef} src={selectAudio} preload="auto" />

      <TitleBar />

      <main className="app-body">
        <div className="left-panel">
          <div className="controls-top">
            <motion.button
              className="range-trigger"
              onClick={() => setIsRangeOpen(true)}
              disabled={drawnNumbers.length > 0 || isSpinning}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.985 }}
            >
              <Settings size={16} />
              Configurar quantidade de números
            </motion.button>
          </div>

          <div className="slot-area">
            {isSpinning ? (
              <>
                <div className="slot-machine is-spinning">
                  <div key={slotKey} className={currentNumber !== null ? 'slot-number slot-reveal' : 'slot-number slot-placeholder'}>
                    <NumberTrend value={currentNumber} />
                  </div>
                </div>
                <span className="slot-status spin">Sorteando...</span>
              </>
            ) : isFinished && drawnNumbers.length > 0 ? (
              isAtEnd ? (
                <div className="finish-screen">
                  <div className="finish-icon"><CheckCircle size={64} strokeWidth={1.5} /></div>
                  <span className="finish-title">Fim do Sorteio</span>
                  <span className="finish-sub">Todos os números foram apresentados</span>
                </div>
              ) : (
                <>
                  <div className="number-display">
                    <div className="display-card" key={currentIndex}>
                      <span className="display-order">{drawnNumbers[currentIndex].order}º</span>
                      <NumberTrend value={drawnNumbers[currentIndex].number} className="display-number" />
                      <span className="display-label">{currentIndex + 1} de {drawnNumbers.length}</span>
                    </div>
                    <motion.button
                      className="nav-btn"
                      onClick={() => {
                        handleSelectionSound()
                        setCurrentIndex((i) => i + 1)
                      }}
                      whileHover={reduceMotion ? undefined : { x: 3, rotate: 2 }}
                      whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                    >
                      <ChevronRight size={24} />
                    </motion.button>
                  </div>
                </>
              )
            ) : (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.45 }}
              >
                <div className="slot-machine">
                  <div key={slotKey} className={currentNumber !== null ? 'slot-number slot-reveal' : 'slot-number slot-placeholder'}>
                    <NumberTrend value={currentNumber} />
                  </div>
                </div>
                <span className="slot-status">Aguardando sorteio</span>
              </motion.div>
            )}
          </div>

          <div className="actions">
            <motion.button
              className="btn btn-primary"
              onClick={() => { setIsRangeOpen(false); startDraw() }}
              disabled={!canDraw}
              whileHover={reduceMotion ? undefined : { y: -3 }}
              whileTap={reduceMotion ? undefined : { y: -1, scale: 0.985 }}
            >
              <Shuffle size={18} />
              {isSpinning ? 'Sorteando...' : 'Sortear'}
            </motion.button>
            {drawnNumbers.length > 0 && !isSpinning && (
              <motion.button
                className="btn btn-secondary"
                onClick={handleReset}
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
              >
                <RotateCcw size={18} />
                Reiniciar
              </motion.button>
            )}
          </div>

          {isFinished && !isSpinning && drawnNumbers.length > 0 && !isAtEnd && (
            <motion.div
              className="finished-msg"
              initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              role="status"
            >
              <CheckCircle size={16} strokeWidth={2} />
              <span>Todos os números sorteados</span>
            </motion.div>
          )}
        </div>

        <div className="right-panel">
          <div className="panel-header">
            <span className="panel-title">Números Sorteados</span>
            {drawnNumbers.length > 0 && (
              <span className="panel-count">{isFinished && drawnNumbers.length > 0 ? Math.min(currentIndex + 1, drawnNumbers.length) : drawnNumbers.length} de {totalNumbers}</span>
            )}
          </div>

          {drawnNumbers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Hash size={48} strokeWidth={1} /></div>
              <span className="empty-text">Nenhum número sorteado ainda</span>
            </div>
          ) : (
                <div className="numbers-grid">
              {drawnNumbers.map((item, i) => {
                const isConcluded = isFinished && !isSpinning && item.order <= currentIndex + 1
                return (
                  <motion.div
                    key={item.number}
                    className={`number-card ${isConcluded ? 'concluded' : ''} card-in`}
                    style={{ animationDelay: `${i * 0.02}s` }}
                    initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.94 }}
                    animate={{ opacity: isConcluded ? 0.45 : 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 28, delay: i * 0.018 }}
                  >
                    <span className="number-order">{item.order}°</span>
                    <span className="number-value">{item.number}</span>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </main>

      <RangeModal
        open={isRangeOpen}
        onClose={() => setIsRangeOpen(false)}
        value={max}
        onChange={handleMaxChange}
        disabled={drawnNumbers.length > 0 || isSpinning}
      />
    </motion.div>
  )
}

export default App
