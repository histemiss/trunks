import { useCallback, useEffect, useState } from 'react'
import type { TrainingTask } from '../types/training'
import { TENDENCY_LABEL, SIDE_LABEL, MOVEMODE_LABEL, FEEDBACK_LABEL } from '../types/training'
import { DIFFICULTIES } from '../lib/stockfish'
import { listTasks, saveTask, deleteTask } from '../lib/db'
import { TRAINING_PRESETS } from '../lib/trainingPresets'
import TaskForm from '../components/TaskForm'

interface TrainingPageProps {
  onBack: () => void
  onStartTask: (task: TrainingTask) => void
}

export default function TrainingPage({ onBack, onStartTask }: TrainingPageProps) {
  const [tasks, setTasks] = useState<TrainingTask[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<TrainingTask | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    let list = await listTasks()
    if (list.length === 0) {
      // 首次进入：用内置模板建库
      for (const p of TRAINING_PRESETS) {
        await saveTask({ ...p, createdAt: Date.now() })
      }
      list = await listTasks()
    }
    setTasks(list)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function handleSubmit(task: TrainingTask) {
    await saveTask(task)
    setShowForm(false)
    setEditing(null)
    refresh()
  }

  async function handleDelete(id: number) {
    await deleteTask(id)
    refresh()
  }

  return (
    <div className="training-page">
      <header className="app-header">
        <button className="exit-btn" onClick={onBack} aria-label="返回首页">
          ← 首页
        </button>
        <h1>策略训练</h1>
        <span className="version">布局 · 倾向 · 执行策略</span>
      </header>

      <div className="training-actions">
        <button
          className="new-task-btn"
          onClick={() => {
            setEditing(null)
            setShowForm(true)
          }}
        >
          ＋ 新建任务
        </button>
      </div>

      {loading ? (
        <div className="empty-tip">加载中…</div>
      ) : tasks.length === 0 ? (
        <div className="empty-tip">暂无任务，点击「新建任务」创建</div>
      ) : (
        <div className="task-list">
          {tasks.map((t) => (
            <div key={t.id} className="task-card">
              <div className="task-head">
                <span className="task-name">{t.name}</span>
                <span className="task-cat">{TENDENCY_LABEL[t.tendency.category]}</span>
              </div>
              <div className="task-focus">{t.tendency.focus || '—'}</div>
              <div className="task-meta">
                <span>{SIDE_LABEL[t.execution.side]}</span>
                <span>难度·{DIFFICULTIES[t.execution.difficulty].label}</span>
                <span>{MOVEMODE_LABEL[t.execution.moveMode]}</span>
                <span>{FEEDBACK_LABEL[t.execution.feedbackTiming]}</span>
              </div>
              <div className="task-actions">
                <button className="start-task-btn" onClick={() => onStartTask(t)}>
                  开始训练 →
                </button>
                <button
                  className="edit-btn"
                  onClick={() => {
                    setEditing(t)
                    setShowForm(true)
                  }}
                >
                  编辑
                </button>
                <button className="del-btn" onClick={() => t.id != null && handleDelete(t.id)}>
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <TaskForm
          initial={editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
