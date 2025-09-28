import { api } from './app.js';

async function load(){
  const id = window.location.pathname.split('/').pop();
  const res = await fetch('/api/books/' + id);
  const b = await res.json();
  const cont = document.getElementById('book-container');
  cont.innerHTML = `
    <h4>${b.title}</h4>
    <p class="grey-text">by ${b.author}</p>
    <p>Rating: ${b.avgRating || 0}/5</p>
    <button id="borrow-btn" class="btn" ${b.copiesAvailable? '' : 'disabled'}>Borrow</button>
  `;
  const user = JSON.parse(localStorage.getItem('bh_user')||'null');
  document.getElementById('review-panel').style.display = user ? 'block' : 'none';
  if(user){
    const form = document.getElementById('review-form');
    form.bookId.value = b._id;
    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const body = Object.fromEntries(new FormData(form));
      const r = await api('/api/reviews', { method:'POST', body: JSON.stringify(body) });
      if(!r.ok){ const d=await r.json(); return M.toast({ html:d.error||'Error' }); }
      M.toast({ html:'Review added' }); loadReviews(b._id);
    });
    document.getElementById('borrow-btn').addEventListener('click', async ()=>{
      const r = await api('/api/borrows', { method:'POST', body: JSON.stringify({ bookId: b._id }) });
      const d = await r.json();
      if(!r.ok) return M.toast({ html:d.error||'Error' });
      M.toast({ html:'Borrowed!' });
      window.location.href = '/loans';
    });
  }
  loadReviews(b._id);
}
async function loadReviews(id){
  const res = await fetch('/api/reviews/book/' + id);
  const items = await res.json();
  const ul = document.getElementById('reviews');
  ul.innerHTML = '';
  items.forEach(r=>{
    ul.insertAdjacentHTML('beforeend', `<li class="collection-item"><b>${r.user?.name||'User'}</b>: ${r.comment||''} (${r.rating}/5)</li>`);
  });
}
document.addEventListener('DOMContentLoaded', load);
