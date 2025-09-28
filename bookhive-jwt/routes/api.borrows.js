import { Router } from 'express';
import * as ctrl from '../controllers/borrows.controller.js';
import { requireJWT } from '../middleware/auth.js';

const r = Router();
r.use(requireJWT);
r.post('/', ctrl.borrow);
r.post('/:id/return', ctrl.returnBook);
r.get('/me/history', ctrl.myHistory);
export default r;
