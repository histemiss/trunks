interface ControlBarProps {
  onNewGame: () => void
  onUndo: () => void
  onFlip: () => void
  canUndo: boolean
}

export default function ControlBar({ onNewGame, onUndo, onFlip, canUndo }: ControlBarProps) {
  return (
    <div className="controls">
      <button onClick={onNewGame}>↺ 新对局</button>
      <button onClick={onUndo} disabled={!canUndo}>
        悔棋
      </button>
      <button onClick={onFlip}>⇅ 翻转</button>
    </div>
  )
}
