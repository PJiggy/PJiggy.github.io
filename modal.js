// modal.js
import { state, saveState } from './state.js';
import { renderMovieModal, updateReviewVotesInModal } from './render.js';

export function openMovieModal(movie){
  state.openMovieId = movie.id;
  renderMovieModal(movie, state);
  wireMovieModalEvents(movie);
}

export function closeMovie(){
  document.getElementById('movieOverlay').classList.remove('open');
  state.openMovieId = null;
}

function wireMovieModalEvents(movie){
  const modal = document.getElementById('movieModal');

  document.getElementById('closeMovieModal').addEventListener('click', closeMovie);

  /* ---------- STAR PICKER ---------- */
  let chosenRating = 0;
  const stars = modal.querySelectorAll('#starPicker span');

  stars.forEach(s=>{
    s.addEventListener('click', ()=>{
      chosenRating = Number(s.dataset.star);
      stars.forEach(st=> st.classList.toggle('filled', Number(st.dataset.star) <= chosenRating));
    });
  });

  /* ---------- REVIEW SUBMISSION ---------- */
  modal.querySelector('#reviewForm').addEventListener('submit', (e)=>{
    e.preventDefault();

    const username = state.currentUser?.username;
    const text = modal.querySelector('#reviewText').value.trim();

    if(!username){
      alert('You must be logged in to post a review.');
      return;
    }
    if(!text || !chosenRating){
      alert('Please add a comment and a star rating.');
      return;
    }

    movie.reviews.push({
      user: username,
      rating: chosenRating,
      text,
      up: 0,
      down: 0,
      date: new Date().toISOString().slice(0,10)
    });

    saveState();

    // Re-render modal AND re-attach listeners
    renderMovieModal(movie, state);
    wireMovieModalEvents(movie);
  });

  /* ---------- REVIEW VOTING ---------- */
  modal.addEventListener('click', (e)=>{
    const btn = e.target.closest('[data-vote]');
    if(!btn) return;

    const idx = Number(btn.dataset.review);
    const dir = btn.dataset.vote;
    const key = `${movie.id}:${idx}`;
    const current = state.votes[key];
    const review = movie.reviews[idx];

    if(current === dir){
      review[dir]--;
      delete state.votes[key];
    } else {
      if(current) review[current]--;
      review[dir]++;
      state.votes[key] = dir;
    }

    saveState();
    updateReviewVotesInModal(movie.id, idx, review, state.votes);
  });
}

export { wireMovieModalEvents as wireMovieModalEvents };
