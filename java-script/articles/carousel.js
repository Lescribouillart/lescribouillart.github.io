// Carrousel des nouveaux articles
let currentIndex = 0;
let articles = [];
let autoPlayInterval = null;
const autoPlayDelay = 4000; // Délai entre chaque glissement (en ms)
const isInHtmlFolder = window.location.pathname.includes('/html/');
const assetPrefix = isInHtmlFolder ? '../' : './';

function buildArticlesDataUrl() {
    return `${assetPrefix}publication-articles.json`;
}

function buildArticlePageUrl(articleId) {
    const basePath = isInHtmlFolder ? 'affichage-article.html' : 'html/affichage-article.html';
    return `${basePath}?id=${articleId}`;
}

function normalizeAssetPath(path) {
    if (!path) return '';
    if (/^(https?:)?\/\//.test(path) || path.startsWith('/')) {
        return path;
    }
    return `${assetPrefix}${path.replace(/^\.\//, '')}`;
}

function buildCarouselExcerpt(article) {
    const fullExcerpt = article.excerpt || article.carouselExcerpt || '';
    const compactExcerpt = article.carouselExcerpt || '';
    const maxLength = 520;
    const excerpt = compactExcerpt.length >= maxLength * 0.85
        ? compactExcerpt
        : fullExcerpt;

    if (excerpt.length <= maxLength) {
        return excerpt;
    }

    const lastSpace = excerpt.lastIndexOf(' ', maxLength);
    const end = lastSpace > maxLength * 0.7 ? lastSpace : maxLength;
    return `${excerpt.slice(0, end).trim()}…`;
}

async function initCarousel() {
    try {
        // Charger les articles
        const response = await fetch(buildArticlesDataUrl());
        articles = await response.json();
        
        if (articles.length === 0) {
            const carouselRoot = document.querySelector('.left-body-carousel');
            if (carouselRoot) {
                carouselRoot.style.display = 'none';
            }
            return;
        }
        
        // Afficher les articles
        renderCarousel();
        setupEventListeners();
    } catch (error) {
        console.error('Erreur lors du chargement du carrousel:', error);
        const carouselRoot = document.querySelector('.left-body-carousel');
        if (carouselRoot) {
            carouselRoot.style.display = 'none';
        }
    }
}

function renderCarousel() {
    const track = document.getElementById('carousel-track');
    const indicators = document.getElementById('carousel-indicators');
    
    // Vider le contenu
    track.innerHTML = '';
    indicators.innerHTML = '';
    
    // Dupliquer les articles pour un défilement infini
    const duplicatedArticles = [...articles, ...articles];
    
    // Créer les cartes d'articles
    duplicatedArticles.forEach((article, index) => {
        // Carte d'article
        const articleCard = document.createElement('div');
        articleCard.className = 'carousel-item';
        const articleUrl = buildArticlePageUrl(article.id);
        const articleImage = normalizeAssetPath(article.image);
        const articleNumber = String(article.id).padStart(2, '0');
        const articleDate = article.carouselDate || article.date || 'Prochaine parution';
        const articleAuthor = article.author || 'La rédaction';
        const articleExcerpt = buildCarouselExcerpt(article);
        articleCard.innerHTML = `
            <a href="${articleUrl}" class="carousel-card carousel-card-newspaper">
                <div class="carousel-newspaper-masthead">
                    <span class="carousel-newspaper-title">Le Scribouill'art</span>
                    <span class="carousel-newspaper-edition">Édition n° ${articleNumber}</span>
                </div>
                <div class="carousel-newspaper-meta">
                    <span class="carousel-category">${article.category}</span>
                    <span class="carousel-date">${articleDate}</span>
                </div>
                <div class="carousel-newspaper-lead">
                    ${article.image ? `
                        <figure class="carousel-image-wrapper">
                            <img src="${articleImage}" alt="" class="carousel-image">
                            ${article.imageCaption ? `<figcaption>${article.imageCaption}</figcaption>` : ''}
                        </figure>
                    ` : `
                        <div class="carousel-newspaper-placeholder" aria-hidden="true">
                            <span>${articleNumber}</span>
                            <strong>À paraître</strong>
                        </div>
                    `}
                    <div class="carousel-content">
                        <h3 class="carousel-title-article">${article.title}</h3>
                        <p class="carousel-excerpt">${articleExcerpt}</p>
                    </div>
                </div>
                <div class="carousel-newspaper-footer">
                    <span class="carousel-newspaper-author">Par ${articleAuthor}</span>
                    <span class="carousel-link">Lire l'article</span>
                </div>
            </a>
        `;
        track.appendChild(articleCard);
    });
    
    // Créer les indicateurs (une seule fois pour les articles originaux)
    articles.forEach((article, index) => {
        const indicator = document.createElement('button');
        indicator.className = 'carousel-indicator';
        if (index === 0) indicator.classList.add('active');
        indicator.setAttribute('aria-label', `Article ${index + 1}`);
        indicator.addEventListener('click', () => goToSlide(index));
        indicators.appendChild(indicator);
    });
    
    updateCarousel();
}

function updateCarousel() {
    const track = document.getElementById('carousel-track');
    const indicators = document.querySelectorAll('.carousel-indicator');
    
    // Calculer le décalage (défilement d'un article à la fois)
    const offset = -currentIndex * 100;
    track.style.transform = `translateX(${offset}%)`;
    
    // Mettre à jour les indicateurs
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentIndex % articles.length);
    });
}

function nextSlide() {
    currentIndex++;
    
    // Réinitialiser pour la boucle infinie
    if (currentIndex >= articles.length * 2) {
        currentIndex = articles.length;
    }
    
    updateCarousel();
}

function prevSlide() {
    currentIndex--;
    
    if (currentIndex < 0) {
        currentIndex = articles.length - 1;
    }
    
    updateCarousel();
}

function goToSlide(index) {
    currentIndex = index;
    updateCarousel();
}

function startAutoPlay() {
    if (autoPlayInterval) clearInterval(autoPlayInterval);
    autoPlayInterval = setInterval(() => {
        nextSlide();
    }, autoPlayDelay);
}

function stopAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
    }
}

function setupEventListeners() {
    const prevBtn = document.querySelector('.carousel-button-prev');
    const nextBtn = document.querySelector('.carousel-button-next');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
        });
    }
    
    // Support au clavier
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            prevSlide();
        }
        if (e.key === 'ArrowRight') {
            nextSlide();
        }
    });
}

// Initialiser le carrousel au chargement
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCarousel);
} else {
    initCarousel();
}
