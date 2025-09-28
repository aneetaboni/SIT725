import { api } from './app.js';
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('add-book-form');
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const body = Object.fromEntries(new FormData(form));
    const r = await api('/api/books', { method:'POST', body: JSON.stringify(body) });
    const d = await r.json();
    if(!r.ok) return M.toast({ html: d.error || 'Failed' });
    window.location.href = '/books/' + d._id;
  });
});
