import { useCallback, useEffect, useMemo, useState } from 'react'
import { getTaskStats, getTasks } from '../services/taskService.js'
import { getErrorMessage } from '../utils/errors.js'
import { TasksContext } from './TasksContext.js'

export function TasksProvider({ children }) {
  const [tasks, setTasks] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [statsLoading, setStatsLoading] = useState(true)
  const [tasksError, setTasksError] = useState('')
  const [statsError, setStatsError] = useState('')

  const refreshTasks = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getTasks()
      setTasks(result)
      setTasksError('')
      return result
    } catch (requestError) {
      setTasksError(getErrorMessage(requestError))
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshStats = useCallback(async () => {
    setStatsLoading(true)
    try {
      const result = await getTaskStats()
      setStats(result)
      setStatsError('')
      return result
    } catch (requestError) {
      setStatsError(getErrorMessage(requestError))
      return null
    } finally {
      setStatsLoading(false)
    }
  }, [])

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshTasks(), refreshStats()])
  }, [refreshStats, refreshTasks])

  useEffect(() => {
    let active = true
    Promise.allSettled([getTasks(), getTaskStats()])
      .then(([tasksResult, statsResult]) => {
        if (!active) return
        if (tasksResult.status === 'fulfilled') {
          setTasks(tasksResult.value)
          setTasksError('')
        } else {
          setTasksError(getErrorMessage(tasksResult.reason))
        }
        if (statsResult.status === 'fulfilled') {
          setStats(statsResult.value)
          setStatsError('')
        } else {
          setStatsError(getErrorMessage(statsResult.reason))
        }
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
        setStatsLoading(false)
      })

    return () => { active = false }
  }, [])

  const value = useMemo(
    () => ({
      tasks,
      stats,
      loading,
      statsLoading,
      tasksError,
      statsError,
      refreshTasks,
      refreshStats,
      refreshAll,
    }),
    [
      tasks,
      stats,
      loading,
      statsLoading,
      tasksError,
      statsError,
      refreshTasks,
      refreshStats,
      refreshAll,
    ],
  )

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
}
