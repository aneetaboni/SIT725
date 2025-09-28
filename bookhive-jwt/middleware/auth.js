import { verifyAccess } from '../utils/jwt.js';

export function requireJWT(req, res, next){
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if(!token) return res.status(401).json({ error: 'Missing token' });
  try{
    const payload = verifyAccess(token);
    req.user = payload;
    next();
  }catch(e){
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireRole(role){
  return (req,res,next)=>{
    if(!req.user || req.user.role !== role) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}
