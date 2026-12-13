(function () {
    'use strict';

    /*log utente*/ 
    function checkUserAndShowFeatures(gameName) {
        const isUserLoggedIn = document.querySelector('.nav-left span') !== null || document.getElementById('btn_logout') !== null;

        const playlistContainer = document.getElementById('playlist-section-container');
        const priceContainer = document.getElementById('price-widget-container');

        if (isUserLoggedIn) {
            playlistContainer?.classList.remove('hidden');

            if (gameName) {
                fetchGamePrices(gameName);
            }
        } else {
            playlistContainer?.classList.add('hidden');
            priceContainer?.classList.add('hidden');
        }
    }

    /*recupera prezzi*/
    async function fetchGamePrices(gameTitle) {
        const priceWidget = document.getElementById('price-widget-container');
        if (!priceWidget){
            return;
        } 

        try {
            const res = await fetch(`/api/games/prices?title=${encodeURIComponent(gameTitle)}`);
            const data = await res.json();

            if (data && data.success && data.deal) {
                const currentVal = document.getElementById('price-current-value');
                const historicalLow = document.getElementById('price-historical-low');
                const storeName = document.getElementById('price-store-name');
                const dealLink = document.getElementById('price-deal-link');

                if (currentVal) currentVal.textContent = data.deal.price;
                if (historicalLow) historicalLow.textContent = `Lowest: ${data.deal.historicalLow}`;
                if (storeName) storeName.textContent = `on ${data.deal.store || 'Store'}`;
                if (dealLink) {
                    dealLink.href = data.deal.url || '#';
                    dealLink.textContent = 'Show deal';
                }

                priceWidget.classList.remove('hidden');
            } else {
                priceWidget.classList.add('hidden');
            }
        } catch (err) {
            console.error('Error loading pricies:', err);
            priceWidget.classList.add('hidden');
        }
    }

    /*visualizza*/
    function renderGameDetails(game) {
        document.getElementById('detail-cover-img').src = game.image || '/images/no-cover.png';
        const detailTitle = document.getElementById('detail-title');

        if (game.released) {
            detailTitle.textContent = `${game.name} (${game.released})`;
        } else {
            detailTitle.textContent = game.name;
        }

        let platformsText = 'N/D';
        if (Array.isArray(game.platforms) && game.platforms.length > 0) {
            platformsText = game.platforms.join(', ');
        } else if (typeof game.platforms === 'string' && game.platforms.trim() !== '' && game.platforms !== '[]') {
            try {
                const parsed = JSON.parse(game.platforms);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    platformsText = parsed.join(', ');
                } else {
                    platformsText = game.platforms;
                }
            } catch {
                platformsText = game.platforms;
            }
        }

        document.getElementById('detail-platforms-list').textContent = platformsText;
        document.getElementById('detail-summary-text').textContent = game.summary || 'No description available.';
    }

    /* inizializzazione pagina*/
    async function initGamePage() {
        const urlParams = new URLSearchParams(window.location.search);
        const urlGameId = urlParams.get('id');

        let sessionGame = null;
        try {
            sessionGame = JSON.parse(sessionStorage.getItem('selectedGame'));
        } catch (e) {
            sessionGame = null;
        }

        let gameToRender = null;

        if (sessionGame && sessionGame.name && sessionGame.summary && (!urlGameId || String(sessionGame.id) === String(urlGameId))) {
            gameToRender = sessionGame;
        } else {
            let targetId = null;

            if (urlGameId) {
                targetId = urlGameId;
            } else if (sessionGame) {
                targetId = sessionGame.id;
            }

            if (!targetId) {
                const searchPath = '/search';
                return window.page ? window.page(searchPath) : window.location.href = searchPath;
            }

            document.getElementById('detail-title').textContent = 'Loading';
            document.getElementById('detail-summary-text').textContent = 'Loading description';

            try {
                const res = await fetch(`/api/games/details/${targetId}`);
                const data = await res.json();

                if (data.success && data.game) {
                    gameToRender = data.game;
                    sessionStorage.setItem('selectedGame', JSON.stringify(gameToRender));
                } else {
                    document.getElementById('detail-title').textContent = 'Game not found';
                    document.getElementById('detail-summary-text').textContent = 'Unable to find description for this game';
                    return;
                }
            } catch (err) {
                console.error('Error finding details:', err);
                document.getElementById('detail-title').textContent = 'Loading error';
                return;
            }
        }

        renderGameDetails(gameToRender);
        checkUserAndShowFeatures(gameToRender.name);
        loadRecommended(gameToRender.id);
    }

    /* consigliati*/
    async function loadRecommended(gameId) {
        const grid = document.getElementById('recommended-games-list');
        if (!grid){
            return;
        } 

        try {
            const res = await fetch(`/api/games/${gameId}/similar`);
            const data = await res.json();

            if (data.success && data.similar?.length) {
                grid.textContent = '';
                data.similar.forEach(rec => {
                    const card = document.createElement('div');
                    card.className = 'recommended-card game-click-recommended';
                    card.dataset.id = rec.id;
                    card.dataset.name = rec.name;
                    card.dataset.image = rec.background_image;
                    card.dataset.released = rec.released;
                    card.dataset.summary = rec.summary || '';
                    card.dataset.platforms = JSON.stringify(rec.platforms || []);

                    card.innerHTML = `
                        <img src="${rec.background_image || '/images/no-cover.png'}" alt="${rec.name}">
                        <h4>${rec.name}</h4>
                        <p>${rec.released || ''}</p>
                    `;
                    grid.appendChild(card);
                });
            } else {
                grid.textContent = 'No similar game found';
            }
        } catch {
            grid.textContent = 'Error loading similar games';
        }
    }

    
    initGamePage();

    /*protezione duplicazione listener*/
    if (document._gameInfoListenerActive) {
        return;
    }
    document._gameInfoListenerActive = true;

    /* eventi clickl*/
    document.addEventListener('click', async (e) => {
        if (e.target.id === 'btn-back-search') return window.history.back();

       
        const recCard = e.target.closest('.game-click-recommended');
        if (recCard) {
            let platforms = [];
            try { platforms = JSON.parse(recCard.dataset.platforms); } catch {}

            const selectedGame = {
                id: recCard.dataset.id,
                name: recCard.dataset.name,
                image: recCard.dataset.image,
                released: recCard.dataset.released,
                summary: recCard.dataset.summary,
                platforms: platforms
            };

            sessionStorage.setItem('selectedGame', JSON.stringify(selectedGame));
            
            if (typeof window.page === 'function') {
                window.page(`/gameinfo?id=${recCard.dataset.id}`);
            }

            initGamePage();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (e.target.id === 'btn-add-playlist-detail') {
            const game = JSON.parse(sessionStorage.getItem('selectedGame'));
            const dropdown = document.getElementById('detail-playlist-dropdown');
            if (!dropdown || !game) return;

            if (!dropdown.classList.contains('hidden')) return dropdown.classList.add('hidden');

            dropdown.textContent = 'Caricamento';
            dropdown.classList.remove('hidden');

            try {
                const res = await fetch(`/api/playlist/list?game_id=${game.id}`);
                const data = await res.json();

                if (data.success) {
                    const available = data.playlists.filter(pl => !pl.has_game);
                    dropdown.textContent = '';

                    if (!available.length) {
                        if (data.playlists.length) {
                            dropdown.textContent = 'Already in your playlist.';
                        } else {
                            dropdown.textContent = 'No playlist created.';
                        }
                    } else {
                        available.forEach(pl => {
                            const btn = document.createElement('button');
                            btn.className = 'btn-select-playlist-detail';
                            btn.dataset.playlistId = pl.id;
                            btn.textContent = pl.name;
                            dropdown.appendChild(btn);
                        });
                    }
                }
            } catch {
                dropdown.textContent = 'Error loading your playlist';
            }
            return;
        }

        if (e.target.classList.contains('btn-select-playlist-detail')) {
            const game = JSON.parse(sessionStorage.getItem('selectedGame'));
            const message = document.getElementById('detail-card-message');
            const dropdown = document.getElementById('detail-playlist-dropdown');

            if (dropdown) {
                dropdown.classList.add('hidden');
            }

            if (!game) {
                return;
            }

            let platformsList = [];
            if (Array.isArray(game.platforms)) {
                platformsList = game.platforms;
            } else if (typeof game.platforms === 'string') {
                try {
                    platformsList = JSON.parse(game.platforms);
                } catch {
                    platformsList = game.platforms.split(',').map(p => p.trim());
                }
            }

            try {
                const res = await fetch('/api/playlist/game/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        playlist_id: e.target.dataset.playlistId,
                        game_id: game.id,
                        game_name: game.name,
                        game_image: game.image,
                        released: game.released || '',
                        summary: game.summary || '',
                        platforms: platformsList
                    })
                });
                const data = await res.json();

                if (message) {
                    if (data.success) {
                        message.textContent = 'Added to playlist!';
                        message.className = 'card-message message-success';
                    } else {
                        message.textContent = data.error || 'Error adding game.';
                        message.className = 'card-message message-error';
                    }
                    setTimeout(() => {
                        message.textContent = '';
                        message.className = 'card-message';
                    }, 2500);
                }
            } catch (err) {
                console.error('Error', err);
            }
            return;
        }

        
        if (!e.target.closest('#playlist-section-container')) {
            document.getElementById('detail-playlist-dropdown')?.classList.add('hidden');
        }
    });
})();