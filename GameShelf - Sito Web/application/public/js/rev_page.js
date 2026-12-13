(function () {
    loadReviewedGames();

    async function loadReviewedGames() {
        const grid = document.getElementById('reviewed-games-grid');
        if (!grid){
            return;
        } 

        grid.innerHTML = '<p class="loading-message">Loading reviewed games</p>';

        try {
            const res = await fetch('/api/reviews/games', { credentials: 'include' });
            if (res.status === 401 || res.status === 403) {
                grid.innerHTML = '<p class="empty-message">Session expired please log in again</p>';
                return;
            }
            const data = await res.json();
            if (!data.success || !data.games || data.games.length === 0) {
                grid.innerHTML = '<p class="empty-message">No reviewed games found </p>';
                return;
            }

            grid.innerHTML = data.games.map(game => `
                <div class="game-card">
                    <img src="${game.game_image || '/images/no-cover.png'}" alt="${game.game_name}">
                    <div class="game-info">
                        <h3>${game.game_name}</h3>
                        <p><strong>Rating:</strong> ${Number(game.avg_rating).toFixed(1)} / 5 </p>
                        <p><strong>Reviews:</strong> ${game.review_count}</p>
                    </div>
                    <div class="game-buttons">
                        <a href="/reviews/${encodeURIComponent(game.game_id)}" class="btn-info">
                            Read Reviews
                        </a>
                    </div>
                </div>
            `).join('');

        } catch (err) {
            console.error('Error loading reviewed games:', err);
            grid.innerHTML = '<p class="empty-message">Error loading games</p>';
        }
    }
})();