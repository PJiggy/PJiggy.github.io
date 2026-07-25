// main.js
import { populateGenres, renderGrid } from './render.js';
import { GENRES, loadState, loadUsers, state } from './state.js';
import { wireGlobalEvents } from './events.js';

loadUsers();
loadState();
populateGenres(GENRES);

(function init(){
  // start with empty grid; user types to search OMDb
  renderGrid([]);
  wireGlobalEvents();

  const authBtn = document.getElementById('authBtn');
  if (state.currentUser) {
    authBtn.textContent = `${state.currentUser.username} · Log out`;
  }
})();
