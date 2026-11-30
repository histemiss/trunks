import { useState } from 'react'
import HomePage from './pages/HomePage'
import BoardPage from './pages/BoardPage'
import TrainingPage from './pages/TrainingPage'
import type { GameMode } from './components/ModeSelector'
import type { Difficulty } from './lib/stockfish'
import type { TrainingTask } from './types/training'

type Page = 'home' | 'training' | 'board'

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [mode, setMode] = useState<GameMode>('pvp')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [activeTask, setActiveTask] = useState<TrainingTask | null>(null)
  const [gameId, setGameId] = useState(0)

  const enterFreeGame = () => {
    setActiveTask(null)
    setGameId((id) => id + 1)
    setPage('board')
  }

  const enterTask = (task: TrainingTask) => {
    setActiveTask(task)
    setGameId((id) => id + 1)
    setPage('board')
  }

  const exitToHome = () => {
    setActiveTask(null)
    setPage('home')
  }

  if (page === 'home') {
    return (
      <HomePage
        mode={mode}
        onModeChange={setMode}
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
        onStart={enterFreeGame}
        onOpenTraining={() => setPage('training')}
      />
    )
  }

  if (page === 'training') {
    return <TrainingPage onBack={() => setPage('home')} onStartTask={enterTask} />
  }

  // 训练任务 → 映射到对局参数
  const boardMode: GameMode = activeTask
    ? activeTask.execution.side === 'human-white'
      ? 'ai-black'
      : 'ai-white'
    : mode
  const boardDifficulty = activeTask ? activeTask.execution.difficulty : difficulty

  return (
    <BoardPage
      key={gameId}
      mode={boardMode}
      difficulty={boardDifficulty}
      initialFen={activeTask?.initialFen}
      onExit={exitToHome}
    />
  )
}
