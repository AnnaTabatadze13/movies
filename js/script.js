const API_KEY = 'afe47248';
const API_BASE_URL = 'https://www.omdbapi.com/';

const featuredMovieIds = [
    'tt0111161',
    'tt0468569',
    'tt0137523',
    'tt0109830',
    'tt1375666',
    'tt0816692'
];

const burger = document.getElementById('burger');
const navMenu = document.getElementById('navMenu');
const header = document.getElementById('header');
const heroSearchInput = document.getElementById('heroSearchInput');
const heroSearchBtn = document.getElementById('heroSearchBtn');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const featuredMoviesContainer = document.getElementById('featuredMovies');
const searchResultsContainer = document.getElementById('searchResults');
const movieModal = document.getElementById('movieModal');
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const modalBody = document.getElementById('modalBody');

burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

navMenu.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
        burger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

let lastScrollPosition = 0;

window.addEventListener('scroll', () => {
    const currentScrollPosition = window.pageYOffset;
    
    if (currentScrollPosition > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
    
    lastScrollPosition = currentScrollPosition;
});

async function fetchMovieById(imdbId) {
    try {
        const response = await fetch(`${API_BASE_URL}?i=${imdbId}&apikey=${API_KEY}`);
        const data = await response.json();
        
        if (data.Response === 'True') {
            return data;
        } else {
            throw new Error(data.Error);
        }
    } catch (error) {
        console.error('Error fetching movie:', error);
        return null;
    }
}

async function fetchMoviesBySearch(searchTerm) {
    try {
        const response = await fetch(`${API_BASE_URL}?s=${searchTerm}&apikey=${API_KEY}`);
        const data = await response.json();
        
        if (data.Response === 'True') {
            const movieDetailsPromises = data.Search.slice(0, 6).map(movie => 
                fetchMovieById(movie.imdbID)
            );
            const movies = await Promise.all(movieDetailsPromises);
            return movies.filter(movie => movie !== null);
        } else {
            throw new Error(data.Error);
        }
    } catch (error) {
        console.error('Error searching movies:', error);
        return [];
    }
}

function createMovieCard(movie) {
    const poster = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster';
    const rating = movie.imdbRating !== 'N/A' ? movie.imdbRating : 'N/A';
    
    return `
        <article class="movie-card" onclick="openMovieModal('${movie.imdbID}')">
            <img src="${poster}" alt="${movie.Title}" class="movie-card__poster" loading="lazy">
            <div class="movie-card__content">
                <h3 class="movie-card__title">${movie.Title}</h3>
                <div class="movie-card__meta">
                    <span class="movie-card__year">
                        📅 ${movie.Year}
                    </span>
                    <span class="movie-card__rating">
                        ⭐ ${rating}
                    </span>
                </div>
            </div>
        </article>
    `;
}

async function loadFeaturedMovies() {
    try {
        const moviePromises = featuredMovieIds.map(id => fetchMovieById(id));
        const movies = await Promise.all(moviePromises);
        
        featuredMoviesContainer.innerHTML = movies
            .filter(movie => movie !== null)
            .map(movie => createMovieCard(movie))
            .join('');
    } catch (error) {
        console.error('Error loading featured movies:', error);
        featuredMoviesContainer.innerHTML = '<p class="search-placeholder">დაფიქსირდა შეცდომა ფილმების ჩატვირთვისას</p>';
    }
}

async function searchMovies(searchTerm) {
    if (!searchTerm.trim()) {
        searchResultsContainer.innerHTML = '<p class="search-placeholder">გთხოვთ შეიყვანოთ ძებნის ტექსტი</p>';
        return;
    }
    
    searchResultsContainer.innerHTML = `
        <div class="movies-grid">
            <div class="movie-card skeleton">
                <div class="skeleton-poster"></div>
                <div class="skeleton-content"></div>
            </div>
            <div class="movie-card skeleton">
                <div class="skeleton-poster"></div>
                <div class="skeleton-content"></div>
            </div>
            <div class="movie-card skeleton">
                <div class="skeleton-poster"></div>
                <div class="skeleton-content"></div>
            </div>
        </div>
    `;
    
    try {
        const movies = await fetchMoviesBySearch(searchTerm);
        
        if (movies.length > 0) {
            searchResultsContainer.innerHTML = `
                <div class="movies-grid">
                    ${movies.map(movie => createMovieCard(movie)).join('')}
                </div>
            `;
        } else {
            searchResultsContainer.innerHTML = '<p class="search-placeholder">ფილმი ვერ მოიძებნა</p>';
        }
    } catch (error) {
        console.error('Error searching movies:', error);
        searchResultsContainer.innerHTML = '<p class="search-placeholder">დაფიქსირდა შეცდომა ძებნისას</p>';
    }
}

heroSearchBtn.addEventListener('click', () => {
    const searchTerm = heroSearchInput.value;
    if (searchTerm.trim()) {
        searchInput.value = searchTerm;
        searchMovies(searchTerm);
        
        document.getElementById('search').scrollIntoView({ behavior: 'smooth' });
    }
});

heroSearchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        heroSearchBtn.click();
    }
});

searchBtn.addEventListener('click', () => {
    const searchTerm = searchInput.value;
    searchMovies(searchTerm);
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

async function openMovieModal(imdbId) {
    movieModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    modalBody.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <p>იტვირთება...</p>
        </div>
    `;
    
    try {
        const movie = await fetchMovieById(imdbId);
        
        if (movie) {
            const poster = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster';
            const rating = movie.imdbRating !== 'N/A' ? movie.imdbRating : 'N/A';
            const plot = movie.Plot !== 'N/A' ? movie.Plot : 'სიუჟეტი მიუწვდომელია';
            
            modalBody.innerHTML = `
                <img src="${poster}" alt="${movie.Title}" class="modal__poster">
                <h2 class="modal__title">${movie.Title}</h2>
                
                <div class="modal__info">
                    <span class="modal__info-item">📅 ${movie.Year}</span>
                    <span class="modal__info-item">⭐ ${rating}/10</span>
                    <span class="modal__info-item">⏱️ ${movie.Runtime}</span>
                    <span class="modal__info-item">🎭 ${movie.Genre}</span>
                </div>
                
                <p class="modal__plot">${plot}</p>
                
                <div class="modal__details">
                    <div class="modal__detail">
                        <div class="modal__detail-label">რეჟისორი</div>
                        <div class="modal__detail-value">${movie.Director}</div>
                    </div>
                    <div class="modal__detail">
                        <div class="modal__detail-label">მსახიობები</div>
                        <div class="modal__detail-value">${movie.Actors}</div>
                    </div>
                    <div class="modal__detail">
                        <div class="modal__detail-label">ენა</div>
                        <div class="modal__detail-value">${movie.Language}</div>
                    </div>
                    <div class="modal__detail">
                        <div class="modal__detail-label">ქვეყანა</div>
                        <div class="modal__detail-value">${movie.Country}</div>
                    </div>
                    <div class="modal__detail">
                        <div class="modal__detail-label">ჯილდოები</div>
                        <div class="modal__detail-value">${movie.Awards !== 'N/A' ? movie.Awards : 'არ არის ხელმისაწვდომი'}</div>
                    </div>
                    <div class="modal__detail">
                        <div class="modal__detail-label">Box Office</div>
                        <div class="modal__detail-value">${movie.BoxOffice !== 'N/A' ? movie.BoxOffice : 'არ არის ხელმისაწვდომი'}</div>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading movie details:', error);
        modalBody.innerHTML = `
            <div style="text-align: center; padding: 50px;">
                <p>დაფიქსირდა შეცდომა ფილმის ჩატვირთვისას</p>
            </div>
        `;
    }
}

function closeMovieModal() {
    movieModal.classList.remove('active');
    document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeMovieModal);
modalOverlay.addEventListener('click', closeMovieModal);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && movieModal.classList.contains('active')) {
        closeMovieModal();
    }
});

window.openMovieModal = openMovieModal;

document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedMovies();
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
