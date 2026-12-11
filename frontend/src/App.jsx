import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import AddTaskPage from './pages/AddTaskPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import EditTaskPage from './pages/EditTaskPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import TaskDetailsPage from './pages/TaskDetailsPage.jsx'
import TasksPage from './pages/TasksPage.jsx'
import { TasksProvider } from './providers/TasksProvider.jsx'
import { ToastProvider } from './providers/ToastProvider.jsx'

export default function App() {
  return (
    <ToastProvider>
      <TasksProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="tasks/new" element={<AddTaskPage />} />
              <Route path="tasks/:id/edit" element={<EditTaskPage />} />
              <Route path="tasks/:id" element={<TaskDetailsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TasksProvider>
    </ToastProvider>
  )
}
