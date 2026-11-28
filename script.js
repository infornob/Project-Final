const API_KEY = "eff616cf";

const searchForm = document.querySelector("#searchForm");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const moviesGrid = document.querySelector("#moviesGrid");
const resultsInfo = document.querySelector("#resultsInfo");

let currentMovies = [];

function showLoading() {
  moviesGrid.innerHTML = Array.from(
    { length: 10 },
    () => `
      <div class="movie-card--skeleton">
        <div class="movie-card__img--skeleton"></div>
        <div class="movie-card__title--skeleton"></div>
        <div class="movie-card__year--skeleton"></div>
      </div>
    `,
  ).join("");
}

async function fetchMovies(searchTerm) {
  showLoading();
  resultsInfo.innerHTML = `<span>Showing: </span>${searchTerm}`;

  try {
    const response = await fetch(
      `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm)}`,
    );

    if (!response.ok) {
      throw new Error("The movie service could not be reached.");
    }

    const data = await response.json();

    if (data.Response === "False") {
      currentMovies = [];
      moviesGrid.innerHTML = `<p>No movies found for "${searchTerm}".</p>`;
      return;
    }

    currentMovies = data.Search;
    renderMovies(currentMovies);
  } catch (error) {
    currentMovies = [];
    moviesGrid.innerHTML = `<p>Something went wrong: ${error.message}</p>`;
  }
}

function renderMovies(movies) {
  moviesGrid.innerHTML = movies
    .map((movie) => {
      const poster =
        movie.Poster && movie.Poster !== "N/A"
          ? `<img
              class="movie-card__img"
              src="${movie.Poster}"
              alt="Poster for ${movie.Title}"
              onerror="this.replaceWith(Object.assign(document.createElement('div'), {className: 'movie-card__poster-placeholder', innerHTML: 'Movie Poster<br>Not Available'}))"
            />`
          : `<div class="movie-card__poster-placeholder">
              Movie Poster<br />Not Available
            </div>`;

      return `
        <div class="movie-card">
          ${poster}
          <h2 class="movie-card__title">${movie.Title}</h2>
          <p class="movie-card__year">${movie.Year}</p>
        </div>
      `;
    })
    .join("");
}

function sortMovies(sortBy) {
  const sortedMovies = [...currentMovies];

  if (sortBy === "a-z") {
    sortedMovies.sort((a, b) => a.Title.localeCompare(b.Title));
  } else if (sortBy === "z-a") {
    sortedMovies.sort((a, b) => b.Title.localeCompare(a.Title));
  } else if (sortBy === "newest") {
    sortedMovies.sort(
      (a, b) => Number.parseInt(b.Year) - Number.parseInt(a.Year),
    );
  } else if (sortBy === "oldest") {
    sortedMovies.sort(
      (a, b) => Number.parseInt(a.Year) - Number.parseInt(b.Year),
    );
  }

  renderMovies(sortedMovies);
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const searchTerm = searchInput.value.trim();
  if (!searchTerm) return;

  sortSelect.value = "default";
  fetchMovies(searchTerm);
});

sortSelect.addEventListener("change", (event) => {
  sortMovies(event.target.value);
});

fetchMovies("Marvel");
