/* public/js/home.js */
(function () {
    'use strict';

    const container = document.getElementById('release-calendar');
    if (!container) return;

    const MONTHS_TO_SHOW = 12;
    const today = new Date();
    const monthCache = new Map();

    /* barra dei mesi e lista delle uscite */
    const nav = document.createElement('div');
    nav.className = 'release-months';

    const listEl = document.createElement('div');
    listEl.className = 'release-list';

    let activeOffset = 0;

    function monthStart(offset) {
        return new Date(today.getFullYear(), today.getMonth() + offset, 1);
    }

    function monthKey(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }

    function dayKey(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    /* primo e primo del mese successivo, in secondi UNIX */
    function monthRange(monthDate) {
        const start = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
        const end = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1);
        return {
            from: Math.floor(start.getTime() / 1000),
            to: Math.floor(end.getTime() / 1000)
        };
    }

    async function loadMonth(monthDate) {
        const key = monthKey(monthDate);
        if (monthCache.has(key)) {
            return monthCache.get(key);
        }

        const range = monthRange(monthDate);
        const res = await fetch(`/api/games/upcoming?from=${range.from}&to=${range.to}`);
        const data = await res.json();

        if (!data.success) {
            throw new Error(data.error || 'Error loading upcoming games');
        }

        monthCache.set(key, data.games);
        return data.games;
    }

    function buildMonthNav() {
        for (let offset = 0; offset < MONTHS_TO_SHOW; offset++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'release-month-btn';
            btn.dataset.offset = offset;
            btn.textContent = monthStart(offset).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            if (offset === activeOffset) {
                btn.classList.add('active');
            }
            nav.appendChild(btn);
        }
    }

    function setActiveMonth(offset) {
        activeOffset = offset;
        nav.querySelectorAll('.release-month-btn').forEach(btn => {
            btn.classList.toggle('active', Number(btn.dataset.offset) === offset);
        });
    }

    function groupByDay(games) {
        const byDay = {};
        games.forEach(game => {
            const key = dayKey(new Date(game.release_timestamp * 1000));
            if (!byDay[key]) {
                byDay[key] = [];
            }
            byDay[key].push(game);
        });
        return byDay;
    }

    function createGameCard(game) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'release-card';
        card.dataset.id = game.id;
        card.dataset.name = game.name;
        card.dataset.image = game.image;
        card.dataset.released = game.released;
        card.dataset.platforms = JSON.stringify(game.platforms);

        const img = document.createElement('img');
        img.src = game.image;
        img.alt = game.name;

        const name = document.createElement('span');
        name.className = 'release-card-name';
        name.textContent = game.name;

        card.append(img, name);
        return card;
    }

    function createDaySection(label, games) {
        const section = document.createElement('div');
        section.className = 'release-day';

        const title = document.createElement('h3');
        title.className = 'release-day-title';
        title.textContent = label;

        const row = document.createElement('div');
        row.className = 'release-day-row';
        games.forEach(game => row.appendChild(createGameCard(game)));

        section.append(title, row);
        return section;
    }

    function renderList(games) {
        listEl.textContent = '';

        if (games.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'release-empty';
            empty.textContent = 'No releases this month.';
            listEl.appendChild(empty);
            return;
        }

        const byDay = groupByDay(games);

        Object.keys(byDay).sort().forEach(key => {
            /* dentro lo stesso giorno, prima i più popolari */
            const dayGames = byDay[key].sort((a, b) => b.popularity - a.popularity);

            const label = new Date(dayGames[0].release_timestamp * 1000).toLocaleDateString('en-US', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });

            listEl.appendChild(createDaySection(label, dayGames));
        });
    }

    async function showMonth(offset) {
        setActiveMonth(offset);
        listEl.textContent = 'Loading...';

        try {
            const games = await loadMonth(monthStart(offset));
            renderList(games);
        } catch (err) {
            console.error('Error loading upcoming releases:', err);
            listEl.textContent = 'Error loading upcoming releases.';
        }
    }

    /* click sul mese: cambia la lista */
    nav.addEventListener('click', (e) => {
        const btn = e.target.closest('.release-month-btn');
        if (!btn) return;
        showMonth(Number(btn.dataset.offset));
    });

    /* click su una card: stesso flusso delle altre liste */
    listEl.addEventListener('click', (e) => {
        const card = e.target.closest('.release-card');
        if (!card) return;

        let platforms = [];
        try {
            platforms = JSON.parse(card.dataset.platforms);
        } catch {
            platforms = [];
        }

        sessionStorage.setItem('selectedGame', JSON.stringify({
            id: card.dataset.id,
            name: card.dataset.name,
            image: card.dataset.image,
            released: card.dataset.released,
            summary: '',
            platforms: platforms
        }));

        if (typeof window.page === 'function') {
            window.page(`/gameinfo?id=${encodeURIComponent(card.dataset.id)}`);
        }
    });

    buildMonthNav();
    container.append(nav, listEl);
    showMonth(activeOffset);
})();