export function errorHandler(err, req, res, _next){
  const status = err.status || 500;
  console.error('[ERROR]', err);
  if(req.accepts('html')){
    return res.status(status).send(`<h2 style="font-family:sans-serif">Error ${status}</h2><pre style="white-space:pre-wrap;font-family:monospace">${err.message}</pre>`);
  }
  res.status(status).json({ error: err.message });
}
