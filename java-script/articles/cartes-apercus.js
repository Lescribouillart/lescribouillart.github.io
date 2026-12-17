// Charger et afficher tous les articles
async function loadArticles() {
    try {
        const response = await fetch('../publication-articles.json');
        const articles = (await response.json()).sort((first, second) =>
            Number(second.id) - Number(first.id)
        );
        
        displayArticles(articles);
    } catch (error) {
        console.error('Erreur lors du chargement des articles:', error);
        document.getElementById('articles-list').innerHTML = 
            '<p>Erreur lors du chargement des articles.</p>';
    }
}

// Afficher les articles sous forme de cartes cliquables
function displayArticles(articles) {
    const container = document.getElementById('articles-list');
    
    if (articles.length === 0) {
        container.innerHTML = '<p>Aucun article disponible pour le moment.</p>';
        return;
    }
    
    container.innerHTML = articles.map((article) => {
        const sentences = (article.excerpt || '').match(/[^.!?]+[.!?]+(?:["»])?|[^.!?]+$/g) || [];
        const splitIndex = Math.min(3, Math.max(1, sentences.length - 1));
        const introduction = sentences.slice(0, splitIndex).join('').trim();
        const continuation = sentences.slice(splitIndex).join('').trim();
        const articleNumber = String(article.id).padStart(2, '0');

        return `
            <a href="affichage-article.html?id=${article.id}" class="article-card article-card-newspaper">
                <div class="carousel-newspaper-masthead">
                    <div class="carousel-newspaper-brand">
                        <span class="carousel-newspaper-title">Le Scribouill'art</span>
                        <span class="carousel-newspaper-edition">Édition n° ${articleNumber}</span>
                    </div>
                    <img src="../images/identite/scribouillart.webp" alt="" class="article-newspaper-logo">
                </div>
                <div class="carousel-newspaper-meta">
                    <span class="carousel-category">${article.category}</span>
                    <span class="carousel-date">${article.date || 'Prochaine parution'}</span>
                </div>
                <div class="carousel-newspaper-lead${article.image ? '' : ' carousel-newspaper-lead--without-image'}">
                    ${article.image ? `
                        <figure class="carousel-image-wrapper">
                            <img src="../${article.image}" alt="${article.title}" class="carousel-image">
                            ${article.imageCaption ? `<figcaption>${article.imageCaption}</figcaption>` : ''}
                        </figure>
                    ` : ''}
                    <div class="carousel-content">
                        <h3 class="carousel-title-article">${article.title}</h3>
                        <p class="carousel-excerpt">${introduction}</p>
                    </div>
                    ${continuation ? `<p class="carousel-excerpt carousel-excerpt-continuation">${continuation}</p>` : ''}
                </div>
                <div class="carousel-newspaper-footer">
                    <span class="carousel-newspaper-author">Par ${article.author || 'La rédaction'}</span>
                    <span class="carousel-link">Lire l'article</span>
                </div>
            </a>
        `;
    }).join('');
}

// Charger les articles au chargement de la page
loadArticles();
