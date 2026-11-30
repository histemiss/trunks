import ModeSelector, { type GameMode } from '../components/ModeSelector'
import type { Difficulty } from '../lib/stockfish'

interface HomePageProps {
  mode: GameMode
  onModeChange: (m: GameMode) => void
  difficulty: Difficulty
  onDifficultyChange: (d: Difficulty) => void
  onStart: () => void
  onOpenTraining: () => void
}

export default function HomePage({
  mode,
  onModeChange,
  difficulty,
  onDifficultyChange,
  onStart,
  onOpenTraining,
}: HomePageProps) {
  return (
    <div className="home">
      <header className="home-header">
        <div className="logo">♞</div>
        <h1>Family Chess Tutor</h1>
        <p className="subtitle">家庭国际象棋教学 · 本地 AI 引擎</p>
      </header>

      <section className="home-section">
        <h2>对局模式</h2>
        <ModeSelector
          mode={mode}
          onModeChange={onModeChange}
          difficulty={difficulty}
          onDifficultyChange={onDifficultyChange}
        />
      </section>

      <div className="home-actions">
        <button className="start-btn" onClick={onStart}>
          开始对局 →
        </button>
        <button className="training-btn" onClick={onOpenTraining}>
          策略训练
        </button>
      </div>

      <footer className="home-footer">
        V0.4 · 双人 / 人机 / 策略训练（Stockfish）· 将杀特效
      </footer>
    </div>
  )
}
