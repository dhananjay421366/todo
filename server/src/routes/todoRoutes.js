import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { createTodo, deleteTodo, getMyTodos, toggleTodo } from '../controller/todo.controller.js';


const router = Router();

// All todo routes require authentication
router.use(authenticateToken);

router.get('/', getMyTodos);
router.post('/', createTodo);
router.patch('/:id', toggleTodo);
router.delete('/:id', deleteTodo);

export default router;