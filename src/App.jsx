import { useEffect, useRef, useState } from 'react'
import { HandScene } from './components/HandScene'
import { FINGER_LABELS, GESTURE_PRESETS } from './data/gestures'
import './App.css'

const DEMO_SEQUENCE = GESTURE_PRESETS.filter((item) => item.id !== 'netral')

function formatTime(date) {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

function FlexColumn({ title, values }) {
  return (
    <div className="sensor-group">
      <div className="sensor-group-title">{title}</div>
      <div className="sensor-bars">
        {FINGER_LABELS.map((finger, index) => {
          const percent = Math.round((values[index] ?? 0) * 100)
          return (
            <div className="sensor-row" key={finger}>
              <span className="sensor-label">{finger}</span>
              <div className="sensor-track">
                <div
                  className="sensor-fill"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="sensor-value">{percent}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function App() {
  const [running, setRunning] = useState(false)
  const [activeGesture, setActiveGesture] = useState(GESTURE_PRESETS[0])
  const [translation, setTranslation] = useState('')
  const [history, setHistory] = useState([])
  const [copied, setCopied] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(false)
  const controlsRef = useRef(null)
  const demoIndexRef = useRef(0)

  function speakText(text) {
    if (!text || !window.speechSynthesis) return

    window.speechSynthesis.cancel()
    const speech = new SpeechSynthesisUtterance(text)
    speech.lang = 'id-ID'
    speech.rate = 0.92
    window.speechSynthesis.speak(speech)
  }

  function applyGesture(gesture, shouldSpeak = autoSpeak) {
    setActiveGesture(gesture)

    if (!gesture.phrase) {
      setTranslation('')
      return
    }

    setTranslation(gesture.phrase)
    setHistory((prev) => {
      const entry = {
        id: `${gesture.id}-${Date.now()}`,
        phrase: gesture.phrase,
        confidence: gesture.confidence,
        time: formatTime(new Date())
      }
      return [entry, ...prev].slice(0, 6)
    })

    if (shouldSpeak) {
      speakText(gesture.phrase)
    }
  }

  useEffect(() => {
    if (!running) return undefined

    const interval = window.setInterval(() => {
      demoIndexRef.current = (demoIndexRef.current + 1) % DEMO_SEQUENCE.length
      applyGesture(DEMO_SEQUENCE[demoIndexRef.current])
    }, 3000)

    return () => window.clearInterval(interval)
  }, [running, autoSpeak])

  function startSystem() {
    setRunning(true)
    if (!translation) {
      demoIndexRef.current = 0
      applyGesture(DEMO_SEQUENCE[0])
    }
  }

  function pauseSystem() {
    setRunning(false)
  }

  function resetSystem() {
    setRunning(false)
    setActiveGesture(GESTURE_PRESETS[0])
    setTranslation('')
    setHistory([])
    setCopied(false)
    demoIndexRef.current = 0
    window.speechSynthesis?.cancel()
  }

  async function copyTranslation() {
    if (!translation || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(translation)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  function resetCamera() {
    controlsRef.current?.reset()
  }

  return (
    <div className="app">
      {/* HEADER */}
      <header className="header">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 11.5V6.2a1.2 1.2 0 1 1 2.4 0v4.3m0-5.1a1.2 1.2 0 1 1 2.4 0v5.1m0-4.4a1.2 1.2 0 1 1 2.4 0v4.9m0-3.3a1.2 1.2 0 1 1 2.4 0v5.6a5.4 5.4 0 0 1-5.4 5.4h-.8A5.4 5.4 0 0 1 5 14.3v-2.1a1.2 1.2 0 0 1 2.4 0"
              />
            </svg>
          </div>

          <div className="brand-text">
            <div className="brand-title-row">
              <h1>Smart Glove BISINDO</h1>
              <span className="academic-badge">TA D3 Teknik Informatika</span>
            </div>
            <p>Sistem Penerjemah Bahasa Isyarat Indonesia Berbasis Sensor Flex &amp; Visualisasi 3D</p>
          </div>
        </div>

        <div className="header-badges">
          <span className="mode-pill">
            <span className="mode-dot" />
            Mode Simulasi Demo
          </span>
          <span className={running ? 'status-pill active' : 'status-pill'}>
            <span className={running ? 'status-dot active' : 'status-dot'} />
            {running ? 'Sistem Aktif' : 'Sistem Berhenti'}
          </span>
        </div>
      </header>

      {/* TOOLBAR */}
      <div className="toolbar">
        <div className="toolbar-meta">
          <span className="toolbar-meta-label">Gestur Aktif:</span>
          <strong className="toolbar-meta-value">{activeGesture.label}</strong>
        </div>

        <div className="controls">
          <button
            type="button"
            className="start-button"
            onClick={startSystem}
          >
            ▶ Mulai
          </button>

          <button
            type="button"
            className="pause-button"
            onClick={pauseSystem}
          >
            Ⅱ Pause
          </button>

          <button
            type="button"
            className="reset-button"
            onClick={resetSystem}
          >
            ↻ Reset
          </button>
        </div>

        <div className="toolbar-actions">
          <button
            type="button"
            className={autoSpeak ? 'ghost-button active' : 'ghost-button'}
            onClick={() => setAutoSpeak((prev) => !prev)}
          >
            {autoSpeak ? '🔊 Auto Suara: On' : '🔇 Auto Suara: Off'}
          </button>
          <button
            type="button"
            className="ghost-button"
            onClick={resetCamera}
          >
            ⌖ Reset Kamera
          </button>
        </div>
      </div>

      {/* WORKSPACE UTAMA */}
      <main className="workspace">
        {/* VISUALISASI DUA TANGAN 3D */}
        <section className="stage-card" aria-label="Visualisasi 3D Dua Tangan">
          <div className="stage-overlay-top">
            <span className="stage-chip">Visualisasi 3D Dual-Hand</span>
            <span className="stage-hint">Seret area kanvas untuk memutar sudut pandang</span>
          </div>

          <div className="hand-view">
            <HandScene
              leftFlex={activeGesture.leftFlex}
              rightFlex={activeGesture.rightFlex}
              controlsRef={controlsRef}
            />
          </div>
        </section>

        {/* PANEL PENERJEMAHAN & TELEMETRI */}
        <aside className="sidebar">
          {/* HASIL TERJEMAHAN */}
          <section className="panel-card translation-card">
            <div className="card-header">
              <div>
                <span className="eyebrow">HASIL PENERJEMAHAN</span>
                <h2>Output Teks &amp; Suara</h2>
              </div>

              {activeGesture.confidence && (
                <span className="confidence-badge">
                  Akurasi {activeGesture.confidence}%
                </span>
              )}
            </div>

            <div className={translation ? 'translation-result has-value' : 'translation-result'}>
              {translation || 'Menunggu gerakan BISINDO...'}
            </div>

            <p className="translation-note">
              {translation
                ? activeGesture.description
                : 'Klik Mulai untuk demo otomatis atau pilih gestur di bawah.'}
            </p>

            <div className="translation-actions">
              <button
                type="button"
                className="sound-button"
                onClick={() => speakText(translation)}
                disabled={!translation}
              >
                🔊 Putar Suara
              </button>

              <button
                type="button"
                className="copy-button"
                onClick={copyTranslation}
                disabled={!translation}
              >
                {copied ? '✓ Tersalin' : 'Salin Teks'}
              </button>
            </div>
          </section>

          {/* SIMULATOR GESTUR BISINDO */}
          <section className="panel-card gesture-card">
            <div className="card-header compact">
              <div>
                <span className="eyebrow">UJI GESTUR CEPAT</span>
                <h3>Kosa Kata BISINDO</h3>
              </div>
            </div>

            <div className="gesture-grid">
              {GESTURE_PRESETS.map((gesture) => {
                const isSelected = activeGesture.id === gesture.id
                return (
                  <button
                    type="button"
                    key={gesture.id}
                    className={isSelected ? 'gesture-chip active' : 'gesture-chip'}
                    onClick={() => applyGesture(gesture)}
                  >
                    {gesture.label}
                  </button>
                )
              })}
            </div>
          </section>

          {/* MONITOR SENSOR FLEX */}
          <section className="panel-card sensor-card">
            <div className="card-header compact">
              <div>
                <span className="eyebrow">TELEMETRI SENSOR</span>
                <h3>Data Flex 5 Jari</h3>
              </div>
            </div>

            <div className="sensor-columns">
              <FlexColumn title="Glove Kiri" values={activeGesture.leftFlex} />
              <FlexColumn title="Glove Kanan" values={activeGesture.rightFlex} />
            </div>
          </section>

          {/* RIWAYAT TERJEMAHAN */}
          <section className="panel-card history-card">
            <div className="card-header compact">
              <div>
                <span className="eyebrow">LOG AKTIVITAS</span>
                <h3>Riwayat Terjemahan</h3>
              </div>

              {history.length > 0 && (
                <button
                  type="button"
                  className="text-link-button"
                  onClick={() => setHistory([])}
                >
                  Hapus
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="history-empty">
                Belum ada riwayat gerakan tercatat.
              </p>
            ) : (
              <ul className="history-list">
                {history.map((item) => (
                  <li key={item.id} className="history-item">
                    <div className="history-main">
                      <span className="history-phrase">{item.phrase}</span>
                      <span className="history-meta">
                        {item.time} • {item.confidence}%
                      </span>
                    </div>
                    <button
                      type="button"
                      className="history-speak"
                      onClick={() => speakText(item.phrase)}
                      aria-label={`Putar suara ${item.phrase}`}
                    >
                      🔊
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </main>
    </div>
  )
}

export default App
