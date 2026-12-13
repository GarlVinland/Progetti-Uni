(function () {
    'use strict';

    /*protezione*/
    if (document._searchListenerActive) {
        return;
    } 
    document._searchListenerActive = true;

    document.addEventListener('click', async (e) => {

        const btnInfo = e.target.closest('.btn-info');
        const btnAdd = e.target.closest('.btn-add-to-playlist');
        const btnSelect = e.target.closest('.btn-select-playlist');

        /* info*/
        if (btnInfo) {
            e.preventDefault();
            e.stopPropagation();

            const card = btnInfo.closest('.game-card');
            if (!card || !card.dataset.id) return;

            const gameData = {
                id: card.dataset.id,
                name: card.dataset.name || '',
                image: card.dataset.image || '/images/no-cover.png',
                released: card.dataset.released || '',
                summary: card.dataset.summary || '',
                platforms: card.dataset.platforms || '[]'
            };

            sessionStorage.setItem('selectedGame', JSON.stringify(gameData));

            const path = `/gameinfo?id=${card.dataset.id}`;
            if (typeof window.page === 'function') {
                window.page(path);
            } else {
                window.location.href = path;
            }

            return;
        }

        /* aggiungi */
        if (btnAdd) {
            e.preventDefault();
            e.stopPropagation();

            const card = btnAdd.closest('.game-card');
            const dropdown = card ? card.querySelector('.playlist-dropdown') : null;

            if (!dropdown) return;

            document.querySelectorAll('.playlist-dropdown').forEach(d => {
                if (d !== dropdown){ 
                    d.classList.add('hidden');
                }
            });

            if (!dropdown.classList.contains('hidden')) {
                dropdown.classList.add('hidden');
                return;
            }

            const gameId = btnAdd.dataset.gameId || (card ? card.dataset.id : null);
            if (!gameId){
                return;
            }

            dropdown.innerHTML = `<p class="empty-message">Loading</p>`;
            dropdown.classList.remove('hidden');

            let playlists = [];
            try {
                const res = await fetch(`/api/playlist/list?game_id=${encodeURIComponent(gameId)}`);
                const data = await res.json();
                if (data && data.success) {
                    playlists = data.playlists || [];
                }
            } catch (err) {
                console.error('Error fetching playlists:', err);
            }

            const available = playlists.filter(pl => !pl.has_game);

            if (available.length === 0) {
                dropdown.innerHTML = playlists.length === 0 
                    ? `<p class="empty-message">No playlists yet Create one in Library</p>`
                    : `<p class="empty-message">Already in all your playlists</p>`;
            } else {
                dropdown.innerHTML = available.map(pl => `
                    <button class="btn-select-playlist"
                        data-playlist-id="${pl.id}"
                        data-game-id="${gameId}"
                        data-name="${btnAdd.dataset.name || (card ? card.dataset.name : '')}"
                        data-image="${btnAdd.dataset.image || (card ? card.dataset.image : '')}"
                        data-released="${card ? (card.dataset.released || '') : ''}"
                        data-summary="${card ? (card.dataset.summary || '') : ''}"
                        data-platforms="${card ? (card.dataset.platforms || '') : ''}">${pl.name}
                    </button>
                `).join('');
            }

            return;
        }

        /*dropdown seleziona playlist*/
        if (btnSelect) {
            e.preventDefault();
            e.stopPropagation();

            if (btnSelect.disabled) return;

            const { playlistId, gameId, name, image, released, summary, platforms } = btnSelect.dataset;            
            const card = btnSelect.closest('.game-card');
            const dropdown = card ? card.querySelector('.playlist-dropdown') : null;
            const message = card ? card.querySelector('.card-message') : null;

            btnSelect.disabled = true;
            btnSelect.textContent = 'Adding';

            let platformsList = [];
            try {
                if (typeof platforms === 'string' && platforms.startsWith('[')) {
                    platformsList = JSON.parse(platforms);
                } else if (platforms) {
                    platformsList = platforms.split(',').map(p => p.trim());
                } else {
                    platformsList = [];
                }
            } catch {
                platformsList = [];
            }

            try {
                const res = await fetch('/api/playlist/game/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        playlist_id: playlistId,
                        game_id:     gameId,
                        game_name:   name,
                        game_image:  image,
                        released:    released || '',
                        summary:     summary || '',
                        platforms:   platformsList
                    })
                });
                const data = await res.json();

                if (dropdown) dropdown.classList.add('hidden');

                if (message) {
                    if (data && data.success) {
                        message.textContent = 'Added to playlist!';
                        message.className = 'card-message message-success';
                    } else {
                        message.textContent = (data && data.error) || 'Error adding game';
                        message.className = 'card-message message-error';
                    }
                    setTimeout(() => {
                        message.textContent = '';
                        message.className = 'card-message';
                    }, 2000);
                }

            } catch (err) {
                console.error('Error adding game:', err);
            }
            return;
        }

        if (!e.target.closest('.game-buttons') && !e.target.closest('.playlist-dropdown')) {
            document.querySelectorAll('.playlist-dropdown').forEach(d => d.classList.add('hidden'));
        }
    });
})();