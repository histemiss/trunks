import { useMemo } from 'react'

interface CheckmateOverlayProps {
  winner: string
  onRematch: () => void
  onHome: () => void
}

const COLORS = ['#4cc9f0', '#f7b32b', '#4ade80', '#f87171', '#c084fc', '#f472b6', '#facc15', '#34d399']

/** 将杀特效：全屏覆盖 + 彩带飘落 + 胜利卡片 */
export default function CheckmateOverlay({ winner, onRematch, onHome }: CheckmateOverlayProps) {
  const confetti = useMemo(
    () =>
      Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 3,
        duration: 2.5 + Math.random() * 2.5,
        color: COLORS[i % COLORS.length],
        size: 6 + Math.random() * 8,
      })),
    [],
  )

  return (
    <div className="checkmate-overlay">
      <div className="confetti">
        {confetti.map((c) => (
          <span
            key={c.id}
            className="confetti-piece"
            style={{
              left: `${c.left}%`,
              width: `${c.size}px`,
              height: `${c.size * 1.5}px`,
              background: c.color,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="checkmate-card">
        <div className="trophy">🏆</div>
        <h2>将杀！</h2>
        <p className="winner">{winner}获胜</p>
        <div className="checkmate-actions">
          <button className="rematch-btn" onClick={onRematch}>
            再来一局
          </button>
          <button className="home-btn" onClick={onHome}>
            返回首页
          </button>
        </div>
      </div>
    </div>
  )
}
