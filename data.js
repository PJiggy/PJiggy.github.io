// data.js
import { escapeHtml } from './state.js';

const OMDB_KEY = "8a10831e";   // ← PUT KEY HERE

async function fetchOMDb(title, year){
  try {
    const url = `https://www.omdbapi.com/?t=${encodeURIComponent(title)}&y=${year}&apikey=${OMDB_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    if(data.Response === "False") return null;
    return data;
  } catch (e){
    console.error("OMDb error:", e);
    return null;
  }
}

export async function loadMovies(validate){
  const raw = await fetch('./movies.json');
  const movies = await raw.json();

  const valid = [];
  const rejected = [];

  for(const m of movies){
    const err = validate(m);
    if(err){
      rejected.push(err);
      continue;
    }

    // Fetch OMDb details
    const omdb = await fetchOMDb(m.title, m.year);

    if(omdb){
      m.poster = omdb.Poster && omdb.Poster !== "N/A" ? omdb.Poster : m.poster;
      m.synopsis = omdb.Plot && omdb.Plot !== "N/A" ? omdb.Plot : m.synopsis;
      m.genres = omdb.Genre ? omdb.Genre.split(',').map(g=>g.trim()) : m.genres;
      m.year = omdb.Year || m.year;
    }

    valid.push(m);
  }

  return { MOVIES: valid, rejected };
}
