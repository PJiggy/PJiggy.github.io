// data.js
const OMDB_KEY = "8a10831e"; // replace with your activated key

// Multi-search: top 5 movies
export async function searchOMDb(query){
  if(!query || query.trim().length < 3) return [];

  try {
    const url = `https://www.omdbapi.com/?s=${encodeURIComponent(query)}&type=movie&apikey=${OMDB_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if(data.Response === "False" || !data.Search) return [];

    return data.Search.slice(0, 50).map(item => ({
      id: item.imdbID,
      title: item.Title,
      year: item.Year,
      poster: item.Poster && item.Poster !== "N/A" ? item.Poster : null,
      genres: [],
      synopsis: "",
      reviews: []
    }));
  } catch (e){
    console.error("OMDb search error:", e);
    return [];
  }
}

// Full details for modal + grid enrichment
export async function fetchOMDbDetails(imdbID){
  try {
    const url = `https://www.omdbapi.com/?i=${encodeURIComponent(imdbID)}&plot=full&apikey=${OMDB_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    if(data.Response === "False") return null;
    return data;
  } catch (e){
    console.error("OMDb details error:", e);
    return null;
  }
}
