import express from 'express';
import {
    getTasks,
    createTask,
    assignTask,
    submitTask,
    approveTask,
    rejectTask,
} from '../controllers/taskController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getTasks);
router.post('/', authorize('officer', 'admin'), createTask);
router.put('/:id/assign', assignTask);
router.put('/:id/submit', submitTask);
router.put('/:id/approve', authorize('officer', 'admin'), approveTask);
router.put('/:id/reject', authorize('officer', 'admin'), rejectTask);

export default router;
