import { useEffect, useMemo, useState } from 'react'
import './App.css'
import ColorBlock from './components/ColorBlock.jsx'
import RGBInputs from './components/RGBInputs.jsx'
import MultipleChoice from './components/MultipleChoice.jsx'
import Feedback from './components/Feedback.jsx'
import ReferencePalette from './components/ReferencePalette.jsx'
import { clampRgb, parseRgbInputs, rgbToCss, multipleChoiceOptions, sampleAdaptiveColor, nextColor } from './utils/colors.js'
import { loadStats, saveStats, updateStatsWithAttempt } from './utils/storage.js'

function App() {
  const [mode, setMode] = useState('free') // 'free' | 'mc'
  const [difficulty, setDifficulty] = useState('train') // 'train' | 'easy' | 'steps' | 'full'
  const [stage, setStage] = useState(0) // for training progression
  const [target, setTarget] = useState({ r: 255, g: 0, b: 0 })
  const [inputs, setInputs] = useState({ r: '', g: '', b: '' })
  const [guess, setGuess] = useState(null)
  const [stats, setStats] = useState(null)
  const [options, setOptions] = useState([])

  useEffect(() => {
    const s = loadStats()
    if (s) setStats(s)
  }, [])

  const currentStage = useMemo(() => (difficulty === 'train' ? stage : difficulty === 'easy' ? 0 : difficulty === 'steps' ? 1 : 2), [difficulty, stage])

  const rollTarget = () => {
    const base = difficulty === 'train' ? sampleAdaptiveColor(stats, currentStage) : nextColor(difficulty)
    setTarget(base)
    setGuess(null)
    setInputs({ r: '', g: '', b: '' })
    if (mode === 'mc') setOptions(multipleChoiceOptions(base, stats, 4))
  }

  useEffect(() => {
    rollTarget()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, difficulty, currentStage])

  const submitGuess = (gObj) => {
    const g = clampRgb(gObj ?? parseRgbInputs(inputs.r, inputs.g, inputs.b))
    setGuess(g)
    const next = updateStatsWithAttempt(stats, target, g)
    setStats(next)
    saveStats(next)
    // training: after some correct-close attempts, advance
    if (difficulty === 'train') {
      const close = Math.abs(g.r - target.r) + Math.abs(g.g - target.g) + Math.abs(g.b - target.b) < 90
      if (close) setStage((s) => Math.min(2, s + 0.1))
    }
  }

  const nextRound = () => {
    rollTarget()
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="max-w-4xl mx-auto px-6 py-10">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">RGB Trainer</h1>
            <span className="text-xs text-neutral-500">Minimal. Scandinavian. Focused.</span>
          </div>
          <div className="flex items-center gap-3">
            <select value={mode} onChange={(e) => setMode(e.target.value)} className="h-9 rounded-md border border-neutral-200 bg-white px-2 text-sm">
              <option value="free">Free typing</option>
              <option value="mc">Multiple choice</option>
            </select>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="h-9 rounded-md border border-neutral-200 bg-white px-2 text-sm">
              <option value="train">Training session</option>
              <option value="easy">Primaries & secondaries</option>
              <option value="steps">Stepped (0/128/255)</option>
              <option value="full">Full range</option>
            </select>
          </div>
        </header>

        <main className="flex flex-col items-center gap-8">
          <div className="flex flex-col items-center gap-4">
            <div className="text-sm text-neutral-500">Guess this color</div>
            <div className="h-48 w-48 rounded-2xl border border-black/5 shadow-sm transition-all duration-500" style={{ backgroundColor: rgbToCss(target) }} />
          </div>

          {mode === 'free' ? (
            <RGBInputs values={inputs} onChange={setInputs} onSubmit={() => submitGuess()} disabled={!!guess} />
          ) : (
            <MultipleChoice options={options} onPick={(o) => submitGuess(o)} disabled={!!guess} />
          )}

          <div className="flex items-center gap-3">
            <button onClick={nextRound} className="rounded-md border border-neutral-200 bg-white px-4 py-2 text-sm hover:bg-neutral-50" disabled={!guess}>
              Next
            </button>
            <button onClick={() => { setStats(null); localStorage.clear(); }} className="rounded-md border border-neutral-200 bg-white px-4 py-2 text-sm hover:bg-neutral-50">
              Reset stats
            </button>
          </div>

          <Feedback correct={target} guess={guess} />

          <section className="w-full mt-4">
            <h2 className="text-sm font-medium text-neutral-700 mb-2">Reference palette</h2>
            <ReferencePalette />
          </section>
        </main>
      </div>
    </div>
  )
}

export default App
