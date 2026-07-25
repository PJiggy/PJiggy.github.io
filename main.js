// main.js
import { loadMovies } from './data.js';
import { populateGenres, renderGrid } from './render.js';
import { GENRES, validateMovie, loadState, loadUsers, state } from './state.js';
import { wireGlobalEvents } from './events.js';

loadUsers();
loadState();
populateGenres(GENRES);

(async function init(){
  const { MOVIES, rejected } = await loadMovies(validateMovie);
  renderGrid(MOVIES);
  wireGlobalEvents(MOVIES);

  const authBtn = document.getElementById('authBtn');
  if (state.currentUser) {
    authBtn.textContent = `${state.currentUser.username} · Log out`;
  }

  if(rejected && rejected.length){
    const banner = document.createElement('div');
    banner.className = 'empty-state';
    banner.style.cssText = 'grid-column:1/-1; color:var(--down); padding:0 0 16px; text-align:left;';
    banner.innerHTML = `⚠ ${rejected.length} movie(s) were skipped:<br>${rejected.map(m=>m).join('<br>')}`;
    document.getElementById('movieGrid').prepend(banner);
  }
})();
