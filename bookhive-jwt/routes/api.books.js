import { Router } from 'express';
import * as ctrl from '../controllers/books.controller.js';
import { requireJWT, requireRole } from '../middleware/auth.js';

const r = Router();

r.get('/', ctrl.list);
r.get('/:id', ctrl.getOne);
r.post('/', requireJWT, requireRole('admin'), ctrl.create);
r.put('/:id', requireJWT, requireRole('admin'), ctrl.update);
r.delete('/:id', requireJWT, requireRole('admin'), ctrl.remove);

export default r;
