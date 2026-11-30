import type { Move } from 'chess.js'

interface MoveHistoryProps {
  history: Move[]
  startMoveNumber?: number
}

/**
 * 着法记录：按棋子颜色分列（不假设白方先走），
 * 起始回合号取自初始 FEN 的 fullmove number（支持黑方先行的训练局面）。
 */
export default function MoveHistory({ history, startMoveNumber = 1 }: MoveHistoryProps) {
  const rows: { num: number; white?: string; black?: string }[] = []
  let num = startMoveNumber

  for (const m of history) {
    if (m.color === 'b') {
      const last = rows[rows.length - 1]
      if (last && last.white != null && last.black == null) {
        last.black = m.san
      } else {
        rows.push({ num, black: m.san })
      }
      num++
    } else {
      rows.push({ num, white: m.san })
    }
  }

  if (rows.length === 0) {
    return <div className="move-history empty">尚无着法</div>
  }

  return (
    <div className="move-history">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>白方</th>
            <th>黑方</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="num">{r.num}.</td>
              <td>{r.white ?? ''}</td>
              <td>{r.black ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
