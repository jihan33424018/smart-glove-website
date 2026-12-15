
import { Suspense, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { SkeletonUtils } from 'three-stdlib'
import './App.css'

function HandModel({ position, mirrored = false }) {
  const { scene } = useGLTF('/models/hand.glb')

  const hand = useMemo(
    () => SkeletonUtils.clone(scene),
    [scene]
  )

  return (
    <primitive
      object={hand}
      position={position}
      scale={mirrored ? [-36, 36, 36] : [36, 36, 36]}
    />
  )
}

function App() {
  const [running, setRunning] = useState(false)
  const [translation, setTranslation] = useState('')

  function resetSystem() {
    setRunning(false)
    setTranslation('')
    window.speechSynthesis?.cancel()
  }

  function speakTranslation() {
    if (!translation || !window.speechSynthesis) return

    window.speechSynthesis.cancel()

    const speech = new SpeechSynthesisUtterance(translation)
    speech.lang = 'id-ID'
    speech.rate = 0.9

    window.speechSynthesis.speak(speech)
  }

  return (
    <div className="app">

      {/* HEADER */}
      <header className="header">
        <div className="brand">
          <div className="brand-icon">SG</div>

          <div>
            <h1>Smart Glove BISINDO</h1>
            <p>Sign Language Translator</p>
          </div>
        </div>
      </header>

      {/* AREA UTAMA */}
      <main className="stage">

        {/* TOMBOL KONTROL */}
        <div className="toolbar">

          <div className="system-status">
            <span className={running ? 'status-dot active' : 'status-dot'} />
            {running ? 'Sistem Aktif' : 'Sistem Berhenti'}
          </div>

          <div className="controls">
            <button
              className="start-button"
              onClick={() => setRunning(true)}
            >
              ▶ Mulai
            </button>

            <button
              className="pause-button"
              onClick={() => setRunning(false)}
            >
              Ⅱ Pause
            </button>

            <button
              className="reset-button"
              onClick={resetSystem}
            >
              ↻ Reset
            </button>
          </div>

        </div>

        {/* VISUALISASI DUA TANGAN */}
        <div className="hand-view">

          <Canvas
            camera={{
              position: [0, 0, 18],
              fov: 35
            }}
            dpr={[1, 2]}
          >
            <ambientLight intensity={1.7} />

            <directionalLight
              position={[3, 5, 8]}
              intensity={2}
            />

            <directionalLight
              position={[-5, 2, 5]}
              intensity={1}
            />

            <Suspense fallback={null}>

              {/* TANGAN KIRI */}
              <HandModel
                position={[-4, -0.2, 0]}
                mirrored
              />

              {/* TANGAN KANAN */}
              <HandModel
                position={[4, -0.2, 0]}
              />

            </Suspense>

          </Canvas>

        </div>

        {/* HASIL TERJEMAHAN */}
        <section className="translation-panel">

          <div className="translation-heading">

            <div>
              <span className="eyebrow">
                HASIL PENERJEMAHAN
              </span>

              <h2>Terjemahan Gerakan Glove</h2>
            </div>

            <button
              className="sound-button"
              onClick={speakTranslation}
              disabled={!translation}
            >
              🔊 Putar Suara
            </button>

          </div>

          <div className="translation-result">
            {translation || 'Menunggu gerakan BISINDO...'}
          </div>

          <p className="translation-note">
            {translation
              ? 'Hasil terjemahan siap dibacakan.'
              : 'Hasil gerakan akan muncul sebagai teks dan suara.'}
          </p>

        </section>

      </main>
    </div>
  )
}

export default App
