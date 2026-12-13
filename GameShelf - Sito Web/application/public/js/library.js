(function () {

    document.addEventListener('click', async (e) => {

        const btnInfo = e.target.closest('.btn-info');
        const btnReview = e.target.closest('.btn-review');
        const btnRemove = e.target.closest('.btn-remove');
        const btnCreate = e.target.id === 'btn-create-playlist';
        const btnDelete = e.target.classList.contains('btn-delete-playlist');

        if (btnInfo) {
            e.preventDefault();
            e.stopPropagation();

            const gameId = btnInfo.dataset.gameId;
            const gameName = btnInfo.dataset.name;
            const gameImage = btnInfo.dataset.image;
            const gameReleased = btnInfo.dataset.released || '';
            const gameSummary = btnInfo.dataset.summary || '';
            const gamePlatforms = btnInfo.dataset.platforms || '[]';

            if (gameId && gameName) {
                sessionStorage.setItem('selectedGame', JSON.stringify({
                    id: gameId,
                    name: gameName,
                    image: gameImage || '/images/no-cover.png',
                    released: gameReleased,
                    summary: gameSummary,
                    platforms: gamePlatforms
                }));
                
                const path = `/gameinfo?id=${gameId}`;
                if (typeof window.page === 'function') {
                    window.page(path);
                } else {
                    window.location.href = path;
                }
            }
            return;
        }

        if (btnCreate) {
            const input = document.getElementById('playlist-name');
            const name = input ? input.value.trim() : '';
            const msg = document.getElementById('playlist-message');
            
            if (!name) return;

            try {
                const res = await fetch('/api/playlist/create', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name })
                });
                const data = await res.json();

                if (data.success) {
                    window.location.href = '/library';
                } else if (msg) {
                    msg.textContent = data.error || 'Error creating library';
                    msg.classList.remove('hidden');
                    msg.classList.add('message-error');
                }
            } catch (err) {
                console.error('Error creating playlist:', err);
            }
            return;
        }

        if (btnDelete) {
            const id = e.target.dataset.id;
            if (!id) return;

            e.target.disabled = true;
            e.target.textContent = 'Deleting';

            try {
                const res = await fetch(`/api/playlist/${id}`, { method: 'DELETE' });
                const data = await res.json();

                if (data.success) {
                    const cardEl = document.getElementById(`playlist-${id}`);
                    if (cardEl) cardEl.remove();
                } else {
                    e.target.disabled = false;
                    e.target.textContent = 'Delete';
                }
            } catch (err) {
                console.error('Error deleting playlist:', err);
                e.target.disabled = false;
                e.target.textContent = 'Delete';
            }
            return;
        }

        if (btnRemove) {
            const playlist_id = btnRemove.dataset.playlistId;
            const game_id = btnRemove.dataset.gameId;

            if (!playlist_id || !game_id) {
                return;
            }
            
            btnRemove.disabled = true;
            btnRemove.textContent = 'Removing';

            try {
                const res = await fetch('/api/playlist/game/remove', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ playlist_id, game_id })
                });
                const data = await res.json();

                if (data.success) {
                    const pgameEl = document.getElementById(`pgame-${playlist_id}-${game_id}`);
                    if (pgameEl) pgameEl.remove();
                } else {
                    btnRemove.disabled = false;
                    btnRemove.textContent = 'Remove';
                }
            } catch (err) {
                console.error('Error removing game:', err);
                btnRemove.disabled = false;
                btnRemove.textContent = 'Remove';
            }
            return;
        }

        if (btnReview) {
            const gameId = btnReview.dataset.gameId;
            const gameName = btnReview.dataset.name;
            const gameImage = btnReview.dataset.image;

            sessionStorage.setItem('reviewGame', JSON.stringify({
                game_id: gameId || '',
                game_name: gameName || '',
                game_image: gameImage || ''
            }));
            window.location.href = '/review';
            return;
        }
    });
})();