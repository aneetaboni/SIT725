import jwt from 'jsonwebtoken';
export function signAccess(payload, expiresIn=process.env.TOKEN_EXPIRES_IN||'15m'){
  return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, { expiresIn });
}
export function signRefresh(payload, expiresIn=process.env.REFRESH_EXPIRES_IN||'7d'){
  return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, { expiresIn });
}
export function verifyAccess(token){
  return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
}
export function verifyRefresh(token){
  return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
}
