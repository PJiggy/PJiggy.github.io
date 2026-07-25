// modal.js
import { state, saveState } from './state.js';
import { renderMovieModal, updateReviewVotesInModal } from './render.js';
import { fetchOMDbDetails } from './data.js';

export async function openMovieModal(movie){
  state.openMovieId = movie.id;

  // Fetch full OMDb details
  const full = await fetchOMDbDetails(movie.id);

  const fullMovie = {
    ...movie,
    poster: full?.Poster && full.Poster !== "N/A" ? full.Poster : movie.poster,
    synopsis: full?.Plot || movie.synopsis,
    genres: full?.Genre ? full.Genre.split(',').map(g => g.trim()) : movie.genres,
    year: full?.Year || movie.year
  };

  renderMovieModal(fullMovie);
  wireMovieModalEvents(fullMovie);
}

export function closeMovie(){
  document.getElementById('movieOverlay').classList.remove('open');
  state.openMovieId = null;
}

function wireMovieModalEvents(movie){
  const modal = document.getElementById('movieModal');

  /* -------------------------------------------------------
     Close button
  ------------------------------------------------------- */
  document.getElementById('closeMovieModal').addEventListener('click', closeMovie);

  /* -------------------------------------------------------
     Star picker
  ------------------------------------------------------- */
  let chosenRating = 0;
  const stars = modal.querySelectorAll('#starPicker span');

  stars.forEach(s=>{
    s.addEventListener('click', ()=>{
      chosenRating = Number(s.dataset.star);
      stars.forEach(st=> st.classList.toggle('filled', Number(st.dataset.star) <= chosenRating));
    });
  });

  /* -------------------------------------------------------
     Review submission
  ------------------------------------------------------- */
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

    // Re-render modal and reattach listeners
    renderMovieModal(movie);
    wireMovieModalEvents(movie);
  });

  /* -------------------------------------------------------
     Review voting
  ------------------------------------------------------- */
  modal.addEventListener('click', (e)=>{
    const btn = e.target.closest('[data-vote]');
    if(!btn) return;

    const idx = Number(btn.dataset.review);
    const dir = btn.dataset.vote; // "up" or "down"
    const key = `${movie.id}:${idx}`;
    const current = state.votes[key];
    const review = movie.reviews[idx];

    // Remove vote if clicking same direction
    if(current === dir){
      review[dir]--;
      delete state.votes[key];
    } else {
      // Switch vote
      if(current) review[current]--;
      review[dir]++;
      state.votes[key] = dir;
    }

    saveState();
    updateReviewVotesInModal(movie.id, idx, review);
  });
}

export { wireMovieModalEvents };

  });
}

export { wireMovieModalEvents as wireMovieModalEvents };
