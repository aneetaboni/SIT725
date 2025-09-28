import { Router } from 'express';
import * as ctrl from '../controllers/reviews.controller.js';
import { requireJWT } from '../middleware/auth.js';

const r = Router();
r.get('/book/:bookId', ctrl.listByBook);
r.post('/', requireJWT, ctrl.create);
r.put('/:id', requireJWT, ctrl.update);
r.delete('/:id', requireJWT, ctrl.remove);
export default r;
