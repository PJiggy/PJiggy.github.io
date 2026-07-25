// events.js
import { state, saveState, users, saveUsers, verifyPassword, hashPassword } from './state.js';
import { renderGrid } from './render.js';
import { openMovieModal, closeMovie } from './modal.js';
import { searchOMDb, fetchOMDbDetails } from './data.js';

let currentMovies = [];

// debounce so we don't hammer OMDb
function debounce(fn, delay){
  let t;
  return (...args)=>{
    clearTimeout(t);
    t = setTimeout(()=>fn(...args), delay);
  };
}

export function wireGlobalEvents(){

  /* -------------------------------------------------------
     Card clicks + Watchlist toggle
  ------------------------------------------------------- */
  document.getElementById('movieGrid').addEventListener('click', async (e)=>{
    const watchBtn = e.target.closest('[data-watch]');
    if(watchBtn){
      e.stopPropagation();
      const id = watchBtn.dataset.watch;

      state.watchlist.has(id)
        ? state.watchlist.delete(id)
        : state.watchlist.add(id);

      saveState();
      renderGrid(currentMovies);
      return;
    }

    const card = e.target.closest('[data-movie]');
    if(card){
      const movie = currentMovies.find(m => m.id === card.dataset.movie);
      if(movie) openMovieModal(movie);
    }
  });

  /* -------------------------------------------------------
     Close modal when clicking overlay
  ------------------------------------------------------- */
  document.getElementById('movieOverlay').addEventListener('click', (e)=>{
    if(e.target.id === 'movieOverlay') closeMovie();
  });

  /* -------------------------------------------------------
     OMDb Search (on every keystroke)
  ------------------------------------------------------- */
  const handleSearch = debounce(async (value)=>{
    state.search = value;

    if(!value || value.trim().length < 3){
      currentMovies = [];
      renderGrid(currentMovies);
      return;
    }

    // Step 1: get top 5 OMDb results
    const results = await searchOMDb(value.trim());

    // Step 2: fetch full details for each result
    for (let movie of results) {
      const full = await fetchOMDbDetails(movie.id);
      if (full) {
        movie.genres = full.Genre ? full.Genre.split(',').map(g => g.trim()) : [];
        movie.synopsis = full.Plot || "";
        movie.year = full.Year || movie.year;
        movie.poster = full.Poster && full.Poster !== "N/A" ? full.Poster : movie.poster;
      }
    }

    // Step 3: update list + render
    currentMovies = results;
    renderGrid(currentMovies);

  }, 300);

  document.getElementById('searchInput').addEventListener('input', (e)=>{
    handleSearch(e.target.value);
  });

  /* -------------------------------------------------------
     Genre filter
  ------------------------------------------------------- */
  document.getElementById('genreFilter').addEventListener('change', (e)=>{
    state.genre = e.target.value;
    renderGrid(currentMovies);
  });

  /* -------------------------------------------------------
     Sort dropdown
  ------------------------------------------------------- */
  document.getElementById('sortSelect').addEventListener('change', (e)=>{
    state.sort = e.target.value;
    renderGrid(currentMovies);
  });

  /* -------------------------------------------------------
     Watchlist view toggle
  ------------------------------------------------------- */
  document.getElementById('watchlistBtn').addEventListener('click', ()=>{
    state.view = state.view === 'watchlist' ? 'all' : 'watchlist';
    const btn = document.getElementById('watchlistBtn');
    btn.classList.toggle('active', state.view==='watchlist');
    btn.textContent = state.view==='watchlist' ? '★ Watchlist' : '☆ Watchlist';
    renderGrid(currentMovies);
  });

  /* -------------------------------------------------------
     Auth UI with tabs
  ------------------------------------------------------- */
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

  /* -------------------------------------------------------
     Login form
  ------------------------------------------------------- */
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

  /* -------------------------------------------------------
     Register form
  ------------------------------------------------------- */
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
    saveState();
    authOverlay.classList.remove('open');
  });
}
