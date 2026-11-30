/** Stockfish WASM 引擎封装 —— UCI 协议，浏览器本地运行，无后端 */

export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'master'

export const DIFFICULTIES: Record<Difficulty, { label: string; skill: number; movetime: number }> = {
  beginner: { label: '入门', skill: 0, movetime: 250 },
  easy: { label: '简单', skill: 3, movetime: 400 },
  medium: { label: '中等', skill: 8, movetime: 700 },
  hard: { label: '困难', skill: 15, movetime: 1000 },
  master: { label: '大师', skill: 20, movetime: 1500 },
}

export const DIFFICULTY_ORDER: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'master']

class StockfishEngine {
  private worker: Worker | null = null
  private listeners: ((line: string) => void)[] = []
  private initPromise: Promise<void> | null = null
  private ready = false

  private ensureWorker() {
    if (this.worker) return
    this.worker = new Worker(import.meta.env.BASE_URL + 'stockfish.wasm.js')
    this.worker.onmessage = (e) => {
      const line = String(e.data ?? '').trim()
      if (line) this.listeners.slice().forEach((l) => l(line))
    }
  }

  private send(msg: string) {
    this.ensureWorker()
    this.worker!.postMessage(msg)
  }

  private once(match: (line: string) => boolean): Promise<string> {
    return new Promise((resolve) => {
      const handler = (line: string) => {
        if (match(line)) {
          this.listeners = this.listeners.filter((l) => l !== handler)
          resolve(line)
        }
      }
      this.listeners.push(handler)
    })
  }

  /** 初始化引擎（幂等），等待 uciok */
  init(): Promise<void> {
    if (this.ready) return Promise.resolve()
    if (!this.initPromise) {
      this.initPromise = (async () => {
        this.ensureWorker()
        const uciok = this.once((l) => l === 'uciok')
        this.send('uci')
        await uciok
        this.ready = true
      })()
    }
    return this.initPromise
  }

  /** 计算最佳着法，返回 UCI 字符串（如 e2e4 / e7e8q） */
  async getBestMove(fen: string, difficulty: Difficulty): Promise<string> {
    await this.init()
    const { skill, movetime } = DIFFICULTIES[difficulty]
    this.send(`setoption name Skill Level value ${skill}`)
    const best = this.once((l) => l.startsWith('bestmove'))
    this.send(`position fen ${fen}`)
    this.send(`go movetime ${movetime}`)
    const line = await best
    return line.split(/\s+/)[1] ?? ''
  }

  destroy() {
    if (this.worker) {
      try { this.worker.postMessage('quit') } catch { /* ignore */ }
      this.worker.terminate()
      this.worker = null
      this.ready = false
      this.initPromise = null
      this.listeners = []
    }
  }
}

export const stockfish = new StockfishEngine()

/** 把 UCI 着法拆成 from/to/promotion */
export function parseUci(uci: string): { from: string; to: string; promotion?: string } {
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci.length >= 5 ? uci[4] : undefined,
  }
}
