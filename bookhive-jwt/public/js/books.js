import { api } from './app.js';

async function load(){
  const form = document.getElementById('filters');
  const params = new URLSearchParams(new FormData(form)).toString();
  const res = await fetch('/api/books?' + params);
  const books = await res.json();
  const el = document.getElementById('book-list');
  el.innerHTML = '';
  if(!books.length){
    el.innerHTML = '<div class="col s12 center-align grey-text">No books found.</div>'; return;
  }
  books.forEach(b => {
    el.insertAdjacentHTML('beforeend', `
      <div class="col s12 m6 l4">
        <div class="card hoverable">
          <div class="card-content">
            <span class="card-title"><a href="/books/${b._id}">${b.title}</a></span>
            <p>${b.author}</p>
            <p class="grey-text">Available: ${b.copiesAvailable} • Rating: ${b.avgRating ?? ''}</p>
          </div>
          <div class="card-action">
            <a href="/books/${b._id}">Details</a>
          </div>
        </div>
      </div>
    `);
  });
}
document.addEventListener('DOMContentLoaded', () => {
  if (window.M && M.AutoInit) M.AutoInit();
  const form = document.getElementById('filters');
  form.addEventListener('submit', (e)=>{ e.preventDefault(); load(); });
  document.getElementById('reset-btn').addEventListener('click', (e)=>{ e.preventDefault(); window.location.href='/books'; });
  load();
});
