import { useState } from 'react'
import type { TrainingTask, TendencyCategory, ExecutionStrategy } from '../types/training'
import { TENDENCY_LABEL, SIDE_LABEL, MOVEMODE_LABEL, FEEDBACK_LABEL } from '../types/training'
import { DIFFICULTIES, DIFFICULTY_ORDER, type Difficulty } from '../lib/stockfish'

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

interface TaskFormProps {
  initial?: TrainingTask
  onSubmit: (task: TrainingTask) => void
  onCancel: () => void
}

export default function TaskForm({ initial, onSubmit, onCancel }: TaskFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [fen, setFen] = useState(initial?.initialFen ?? START_FEN)
  const [category, setCategory] = useState<TendencyCategory>(initial?.tendency.category ?? 'opening')
  const [focus, setFocus] = useState(initial?.tendency.focus ?? '')
  const [side, setSide] = useState<ExecutionStrategy['side']>(initial?.execution.side ?? 'human-white')
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.execution.difficulty ?? 'easy')
  const [moveMode, setMoveMode] = useState<ExecutionStrategy['moveMode']>(initial?.execution.moveMode ?? 'engine')
  const [feedbackTiming, setFeedbackTiming] = useState<ExecutionStrategy['feedbackTiming']>(
    initial?.execution.feedbackTiming ?? 'immediate',
  )

  function handleSubmit() {
    if (!name.trim()) {
      alert('请填写任务名称')
      return
    }
    onSubmit({
      id: initial?.id,
      name: name.trim(),
      initialFen: fen.trim() || START_FEN,
      tendency: { category, focus: focus.trim(), description: initial?.tendency.description },
      execution: { side, difficulty, moveMode, feedbackTiming },
      createdAt: initial?.createdAt ?? Date.now(),
    })
  }

  return (
    <div className="form-overlay">
      <div className="task-form">
        <h2>{initial ? '编辑任务' : '新建训练任务'}</h2>

        <label>任务名称</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="如：意大利开局练习" />

        <label>初始化布局（FEN）</label>
        <textarea value={fen} onChange={(e) => setFen(e.target.value)} rows={2} spellCheck={false} />

        <label>训练倾向</label>
        <div className="form-row">
          <select value={category} onChange={(e) => setCategory(e.target.value as TendencyCategory)}>
            {Object.entries(TENDENCY_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <input value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="训练点，如「马的双叉」" />
        </div>

        <label>自动化执行策略</label>
        <div className="form-row">
          <select value={side} onChange={(e) => setSide(e.target.value as ExecutionStrategy['side'])}>
            {Object.entries(SIDE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
            {DIFFICULTY_ORDER.map((d) => (
              <option key={d} value={d}>
                难度·{DIFFICULTIES[d].label}
              </option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <select value={moveMode} onChange={(e) => setMoveMode(e.target.value as ExecutionStrategy['moveMode'])}>
            {Object.entries(MOVEMODE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                走子·{v}
              </option>
            ))}
          </select>
          <select
            value={feedbackTiming}
            onChange={(e) => setFeedbackTiming(e.target.value as ExecutionStrategy['feedbackTiming'])}
          >
            {Object.entries(FEEDBACK_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="form-actions">
          <button className="cancel-btn" onClick={onCancel}>
            取消
          </button>
          <button className="save-btn" onClick={handleSubmit}>
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
