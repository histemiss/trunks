/**
 * IndexedDB 封装 —— 对局存档、策略训练任务、个人进度管理。
 */
import type { TrainingTask } from '../types/training'

const DB_NAME = 'family-chess-tutor'
const DB_VERSION = 2

export interface GameRecord {
  id?: number
  pgn: string
  result: string
  createdAt: number
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains('games')) {
        db.createObjectStore('games', { keyPath: 'id', autoIncrement: true })
      }
      if (!db.objectStoreNames.contains('tasks')) {
        db.createObjectStore('tasks', { keyPath: 'id', autoIncrement: true })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

/** 保存一局棋 */
export async function saveGame(record: GameRecord): Promise<number> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('games', 'readwrite')
    const req = tx.objectStore('games').add(record)
    req.onsuccess = () => resolve(req.result as number)
    req.onerror = () => reject(req.error)
    tx.oncomplete = () => db.close()
  })
}

/** 读取全部对局记录 */
export async function listGames(): Promise<GameRecord[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('games', 'readonly')
    const req = tx.objectStore('games').getAll()
    req.onsuccess = () => resolve(req.result as GameRecord[])
    req.onerror = () => reject(req.error)
    tx.oncomplete = () => db.close()
  })
}

/** 保存训练任务 */
export async function saveTask(task: TrainingTask): Promise<number> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('tasks', 'readwrite')
    const store = tx.objectStore('tasks')
    const req = task.id != null ? store.put(task) : store.add(task)
    req.onsuccess = () => resolve(req.result as number)
    req.onerror = () => reject(req.error)
    tx.oncomplete = () => db.close()
  })
}

/** 读取全部训练任务（按创建时间倒序） */
export async function listTasks(): Promise<TrainingTask[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('tasks', 'readonly')
    const req = tx.objectStore('tasks').getAll()
    req.onsuccess = () => {
      const tasks = (req.result as TrainingTask[]).sort((a, b) => b.createdAt - a.createdAt)
      resolve(tasks)
    }
    req.onerror = () => reject(req.error)
    tx.oncomplete = () => db.close()
  })
}

/** 删除训练任务 */
export async function deleteTask(id: number): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('tasks', 'readwrite')
    const req = tx.objectStore('tasks').delete(id)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
    tx.oncomplete = () => db.close()
  })
}
