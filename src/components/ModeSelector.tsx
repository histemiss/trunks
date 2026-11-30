import { DIFFICULTIES, DIFFICULTY_ORDER, type Difficulty } from '../lib/stockfish'

export type GameMode = 'pvp' | 'ai-black' | 'ai-white'

interface ModeSelectorProps {
  mode: GameMode
  onModeChange: (m: GameMode) => void
  difficulty: Difficulty
  onDifficultyChange: (d: Difficulty) => void
}

const MODES: { value: GameMode; label: string }[] = [
  { value: 'pvp', label: '双人对战' },
  { value: 'ai-black', label: '人机·你执白' },
  { value: 'ai-white', label: '人机·你执黑' },
]

export default function ModeSelector({ mode, onModeChange, difficulty, onDifficultyChange }: ModeSelectorProps) {
  return (
    <div className="mode-selector">
      <div className="mode-row">
        {MODES.map((m) => (
          <button
            key={m.value}
            className={mode === m.value ? 'seg active' : 'seg'}
            onClick={() => onModeChange(m.value)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {mode !== 'pvp' && (
        <div className="mode-row diff">
          <span className="diff-label">难度</span>
          {DIFFICULTY_ORDER.map((d) => (
            <button
              key={d}
              className={difficulty === d ? 'seg active' : 'seg'}
              onClick={() => onDifficultyChange(d)}
            >
              {DIFFICULTIES[d].label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
