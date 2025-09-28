import { api } from './app.js';
async function load(){
  const res = await api('/api/borrows/me/history');
  const items = await res.json();
  const ul = document.getElementById('loans'); ul.innerHTML='';
  items.forEach(l=>{
    const due = new Date(l.dueAt).toDateString();
    const returned = l.returnedAt ? new Date(l.returnedAt).toDateString() : '';
    ul.insertAdjacentHTML('beforeend', `
      <li class="collection-item">
        <span class="title"><b>${l.book?.title||''}</b></span>
        <p>Status: ${l.status} — Due: ${due} ${returned?(' — Returned: '+returned):''}</p>
        ${l.status==='borrowed' ? `<button data-id="${l._id}" class="btn-small return-btn">Return</button>` : ''}
      </li>`);
  });
  document.querySelectorAll('.return-btn').forEach(btn=>btn.addEventListener('click', async ()=>{
    const id = btn.getAttribute('data-id');
    const r = await api('/api/borrows/'+id+'/return', { method:'POST' });
    const d = await r.json();
    if(!r.ok) return M.toast({ html:d.error||'Error' });
    load();
  }));
}
document.addEventListener('DOMContentLoaded', load);
