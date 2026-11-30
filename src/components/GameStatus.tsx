import type { GameSnapshot } from '../hooks/useChessGame'

export default function GameStatus({
  snapshot,
  aiThinking = false,
}: {
  snapshot: GameSnapshot
  aiThinking?: boolean
}) {
  const { turn, inCheck, isCheckmate, isStalemate, isDraw } = snapshot

  let text: string
  let cls = 'status'
  if (aiThinking) {
    text = 'AI 思考中…'
    cls += ' status-thinking'
  } else if (isCheckmate) {
    text = `将杀！${turn === 'w' ? '黑方' : '白方'}获胜 🏆`
    cls += ' status-win'
  } else if (isStalemate) {
    text = '逼和（无子可动）'
    cls += ' status-draw'
  } else if (isDraw) {
    text = '和棋'
    cls += ' status-draw'
  } else if (inCheck) {
    text = `${turn === 'w' ? '白方' : '黑方'}被将军！`
    cls += ' status-check'
  } else {
    text = `${turn === 'w' ? '白方' : '黑方'}走棋`
  }

  return <div className={cls}>{text}</div>
}
