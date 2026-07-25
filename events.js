// events.js
import { state, saveState, users, saveUsers, verifyPassword, hashPassword } from './state.js';
import { renderGrid } from './render.js';
import { openMovieModal, closeMovie } from './modal.js';

export function wireGlobalEvents(MOVIES){
  document.getElementById('movieGrid').addEventListener('click', (e)=>{
    const watchBtn = e.target.closest('[data-watch]');
    if(watchBtn){
      e.stopPropagation();
      const id = watchBtn.dataset.watch;
      state.watchlist.has(id)
        ? state.watchlist.delete(id)
        : state.watchlist.add(id);
      saveState();
      renderGrid(MOVIES);
      return;
    }
    const card = e.target.closest('[data-movie]');
    if(card){
      const movie = MOVIES.find(m => m.id === card.dataset.movie);
      if(movie) openMovieModal(movie);
    }
  });

  document.getElementById('movieOverlay').addEventListener('click', (e)=>{
    if(e.target.id === 'movieOverlay') closeMovie();
  });

  document.getElementById('searchInput').addEventListener('input', (e)=>{
    state.search = e.target.value;
    renderGrid(MOVIES);
  });

  document.getElementById('genreFilter').addEventListener('change', (e)=>{
    state.genre = e.target.value;
    renderGrid(MOVIES);
  });

  document.getElementById('sortSelect').addEventListener('change', (e)=>{
    state.sort = e.target.value;
    renderGrid(MOVIES);
  });

  document.getElementById('watchlistBtn').addEventListener('click', ()=>{
    state.view = state.view === 'watchlist' ? 'all' : 'watchlist';
    const btn = document.getElementById('watchlistBtn');
    btn.classList.toggle('active', state.view==='watchlist');
    btn.textContent = state.view==='watchlist' ? '★ Watchlist' : '☆ Watchlist';
    renderGrid(MOVIES);
  });

  /* ---------- Auth UI with tabs ---------- */

  const authOverlay = document.getElementById('authOverlay');
  const authBtn = document.getElementById('authBtn');
  const tabLogin = document.getElementById('authTabLogin');
  const tabRegister = document.getElementById('authTabRegister');
  const loginPanel = document.getElementById('authLoginPanel');
  const registerPanel = document.getElementById('authRegisterPanel');

  function setAuthTab(mode){
    const isLogin = mode === 'login';
    tabLogin.classList.toggle('active', isLogin);
    tabRegister.classList.toggle('active', !isLogin);
    loginPanel.style.display = isLogin ? 'block' : 'none';
    registerPanel.style.display = isLogin ? 'none' : 'block';
  }

  tabLogin.addEventListener('click', ()=> setAuthTab('login'));
  tabRegister.addEventListener('click', ()=> setAuthTab('register'));

  authBtn.addEventListener('click', ()=>{
    if(state.currentUser){
      state.currentUser = null;
      authBtn.textContent = 'Log in';
      saveState();
      return;
    }
    setAuthTab('login');
    authOverlay.classList.add('open');
  });

  document.getElementById('authClose').addEventListener('click', ()=> authOverlay.classList.remove('open'));
  authOverlay.addEventListener('click', (e)=>{ if(e.target.id==='authOverlay') authOverlay.classList.remove('open'); });

  // Login form
  document.getElementById('authLoginForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    if(!username || !password) return;

    const user = users.find(u => u.username === username);
    if(!user){
      alert('User not found.');
      return;
    }
    const ok = await verifyPassword(user, password);
    if(!ok){
      alert('Incorrect password.');
      return;
    }

    state.currentUser = { id: user.id, username: user.username, name: user.username };
    authBtn.textContent = `${user.username} · Log out`;
    saveState();
    authOverlay.classList.remove('open');
  });

  // Register form
  document.getElementById('authRegisterForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirm = document.getElementById('registerConfirm').value;
    if(!username || !password || !confirm) return;
    if(password !== confirm){
      alert('Passwords do not match.');
      return;
    }
    if(users.some(u => u.username === username)){
      alert('Username already taken.');
      return;
    }

    const passwordHash = await hashPassword(password);
    const user = { id: `local-${Date.now()}`, username, passwordHash };
    users.push(user);
    saveUsers();

    state.currentUser = { id: user.id, username: user.username, name: user.username };
    authBtn.textContent = `${user.username} · Log out`;
    saveState();
    authOverlay.classList.remove('open');
  });
}
