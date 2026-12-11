import { Router } from 'express'
import asyncHandler from '../utils/asyncHandler.js'
import {
  createTask,
  deleteTask,
  getTaskById,
  getTaskStats,
  getTasks,
  updateTask,
} from '../controllers/taskController.js'

const router = Router()

router.route('/').post(asyncHandler(createTask)).get(asyncHandler(getTasks))
router.get('/stats', asyncHandler(getTaskStats))
router
  .route('/:id')
  .get(asyncHandler(getTaskById))
  .put(asyncHandler(updateTask))
  .delete(asyncHandler(deleteTask))

export default router
