import { useEffect, useRef, useState } from 'react'
import { Chessboard } from 'react-chessboard'
import type { Square } from 'chess.js'
import type { GameSnapshot } from '../hooks/useChessGame'

interface GameBoardProps {
  snapshot: GameSnapshot
  onMove: (from: Square, to: Square, promotion?: string) => boolean
  legalMoves: (square: Square) => Square[]
  orientation: 'white' | 'black'
  disabled?: boolean
}

/** 交互式棋盘：支持拖拽与点选走子、合法着法高亮 */
export default function GameBoard({ snapshot, onMove, legalMoves, orientation, disabled = false }: GameBoardProps) {
  const [selected, setSelected] = useState<Square | null>(null)
  const [options, setOptions] = useState<Record<string, React.CSSProperties>>({})
  const [boardWidth, setBoardWidth] = useState(400)
  const containerRef = useRef<HTMLDivElement>(null)

  // 自测容器宽度，显式传给 react-chessboard（避免其内部 ResizeObserver 失效）
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => setBoardWidth(Math.floor(el.offsetWidth) || 400)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const highlight = (square: Square) => {
    const opts: Record<string, React.CSSProperties> = {}
    for (const m of legalMoves(square)) {
      opts[m] = {
        background: 'radial-gradient(circle, rgba(20,20,30,0.28) 22%, transparent 60%)',
        borderRadius: '50%',
      }
    }
    opts[square] = { background: 'rgba(255,213,79,0.45)' }
    setOptions(opts)
  }

  const clearHighlight = () => {
    setSelected(null)
    setOptions({})
  }

  function onDrop(source: Square, target: Square): boolean {
    const ok = onMove(source, target, 'q')
    if (ok) clearHighlight()
    return ok
  }

  function onSquareClick(square: Square) {
    if (snapshot.isGameOver || disabled) return
    if (selected) {
      if (square === selected) {
        clearHighlight()
        return
      }
      const ok = onMove(selected, square, 'q')
      if (ok) {
        clearHighlight()
      } else {
        setSelected(square)
        highlight(square)
      }
    } else {
      setSelected(square)
      highlight(square)
    }
  }

  return (
    <div ref={containerRef} style={{ width: '100%' }}>
      <Chessboard
        id="main-board"
        position={snapshot.fen}
        boardOrientation={orientation}
        boardWidth={boardWidth}
        onPieceDrop={onDrop}
        onSquareClick={onSquareClick}
        customSquareStyles={options}
        animationDuration={200}
        arePiecesDraggable={!snapshot.isGameOver && !disabled}
      />
    </div>
  )
}
