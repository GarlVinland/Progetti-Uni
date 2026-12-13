'use strict';

/* variabili cache token persistenti */
let igdbToken = null;
let igdbTokenExpiry = 0;


/* gestione cache, se non è scaduta la riutilizza per evitare altra autenticazone */
const getIgdbToken = async () => {
    if (igdbToken && Date.now() < igdbTokenExpiry) {
        return igdbToken;
    }

    /* nuovo token, costruisce parametri di credenzioni e fa POST a endpoint Twtich */
    const params = new URLSearchParams({
        client_id: process.env.IGDB_CLIENT_ID,
        client_secret: process.env.IGDB_CLIENT_SECRET,
        grant_type: 'client_credentials'
    });

    const response = await fetch(`https://id.twitch.tv/oauth2/token?${params.toString()}`, {
        method: 'POST'
    });

    if (!response.ok) {
        throw new Error(`Error authenticating with Twitch/IGDB: ${response.status}`);
    }

    /* csalva il nuovo token nelel variabili globali */
    const data = await response.json();

    igdbToken = data.access_token;
    /* arriva in secondi, convertito in millisecondi e sotrazione di  5 minuti, facendolo rinnovare prima del dovuto, evitando scadenze durante richieste*/
    igdbTokenExpiry = Date.now() + (data.expires_in * 1000) - (5 * 60 * 1000);

    return igdbToken;
};

/* funzione di ricerca effettiva*/
const mid_search = async (req, res) => {
    /* legge q dal'URL*/ 
    const query = req.query.q;


    try{
        /* richiama la cache*/ 
        const token = await getIgdbToken();
        

  
        const body = `search "${query.trim()}"; fields name, cover.url, first_release_date, summary, platforms.name, category, follows, rating_count; limit 100;`;

        /* vera richiesta di ricerca*/
        const response = await fetch('https://api.igdb.com/v4/games', {
            method: 'POST',
            headers: {
                'Client-ID': process.env.IGDB_CLIENT_ID,
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'text/plain'
            },
            body: body
        });

        if(!response.ok){
            throw new Error(`IGDB error: ${response.status}`);
        }

        const data = await response.json();


        /* filtro lato js i giochi ottenuti, (0: Main, 8: Remake, 9: Remaster, 10: Expanded) */

        const categories = [0, 8, 9, 10];

        const badKeywords = ['hack', 'rom', 'fan game', 'fangame', 'parody', 'unauthorized'];


        let filtData = data.filter(g => {
            const isOfficialCategory = g.category === undefined || categories.includes(g.category);
            const nameLower = (g.name || '').toLowerCase();
            const isBad = badKeywords.some(kw => nameLower.includes(kw));

            return isOfficialCategory && !isBad;
        });

        filtData.sort((a, b) => {
            const popA = (a.follows || 0) + (a.rating_count || 0);
            const popB = (b.follows || 0) + (b.rating_count || 0);
            return popB - popA;
        });

        /* trasformazione dati in nuovi oggetti che il search.ejs si aspetta */
        const games = filtData.slice(0, 20).map(g => {
            let image = '';
            if (g.cover && g.cover.url) {
                image = 'https:' + g.cover.url.replace('t_thumb', 't_cover_big');

            }

            /* da IGDb arriva timestamp UNIX, lo si converte in millisecondi e si estrae l'anno*/
            let year = '';
            if (g.first_release_date) {
                year = new Date(g.first_release_date * 1000).getFullYear();
            }

            const platforms = (g.platforms && Array.isArray(g.platforms)) ? g.platforms.map(p => p.name) : [];

            return {
                id: g.id,
                name: g.name,
                background_image: image,
                released: year,
                summary: g.summary || 'No description available',
                platforms: platforms
            };

        });

        res.render("pages/search", {
            games: games,
            query: query,
            user: req.user || null 
        });

    }catch(err){
        console.error('Error IGDB search:', err.message);
        res.status(500).render("pages/search", {
            games: [],
            query: query,
            user: req.user || null 
        });
    }
};


/* cerca giochi simili da proporre a quelli cercati quando guardo le informazioni*/
const mid_search_similar = async (req, res) => {
    const {id} = req.params;

    try{
        const token = await getIgdbToken();

        const body = `where id = ${id}; fields similar_games.name, similar_games.cover.url, similar_games.first_release_date, similar_games.summary, similar_games.platforms.name;`;

        const response = await fetch('https://api.igdb.com/v4/games', {
            method: 'POST',
            headers: {
                'Client-ID': process.env.IGDB_CLIENT_ID,
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'text/plain'
            },
            body: body
        });

        if(!response.ok){
            throw new Error(`IGDB error: ${response.status}`);
        }

        const data = await response.json();

        if(!data || data.length === 0 || !data[0].similar_games){
            return res.json({success: true, similar: []});
        }


        /* quantità di giochi simili proposti(ne proponge 5)*/
        const Csimilar = data[0].similar_games.slice(0, 5);

        const similar = Csimilar.map(ris =>{
            let image = '';
            if(ris.cover && ris.cover.url){
                image = 'https:' + ris.cover.url.replace('t_thumb', 't_cover_big');

            }

            let year = '';
            if(ris.first_release_date){
                year = new Date(ris.first_release_date * 1000).getFullYear();
            }

            const platforms = (ris.platforms && Array.isArray(ris.platforms)) 
                ? ris.platforms.map(p => p.name) 
                : [];

            return{
                id: ris.id,
                name: ris.name,
                background_image: image,
                released: year,
                summary: ris.summary || 'No description available',
                platforms: platforms
            };
        });

        res.json({success: true, similar});
    }catch(err){
        console.error('Error IGDB similar:', err.message);
        res.json({success: false, similar: []});
    }
};


/* restituisce dati si un solo gioco con id richiesto*/
const mid_search_details = async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ success: false, error: 'Game ID missing' });
    }

    try {
        const token = await getIgdbToken();
        const body = `where id = ${id}; fields name, cover.url, first_release_date, summary, platforms.name;`;

        const response = await fetch('https://api.igdb.com/v4/games', {
            method: 'POST',
            headers: {
                'Client-ID': process.env.IGDB_CLIENT_ID,
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'text/plain'
            },
            body: body
        });

        if (!response.ok) {
            throw new Error(`IGDB error: ${response.status}`);
        }

        const data = await response.json();

        if (!data || data.length === 0) {
            return res.status(404).json({ success: false, error: 'Game not found' });
        }

        const g = data[0];

        let image = '';
        if (g.cover && g.cover.url) {
            image = 'https:' + g.cover.url.replace('t_thumb', 't_cover_big');
        }

        let year = '';
        if (g.first_release_date) {
            year = new Date(g.first_release_date * 1000).getFullYear();
        }

        const platforms = (g.platforms && Array.isArray(g.platforms)) 
            ? g.platforms.map(p => p.name) 
            : [];

        const game = {
            id: g.id,
            name: g.name,
            image: image || '/images/no-cover.png',
            released: year,
            summary: g.summary || 'No description available',
            platforms: platforms
        };

        res.json({ success: true, game });
    } catch (err) {
        console.error('Errore IGDB details:', err.message);
        res.status(500).json({ success: false, error: 'Error fetching game info' });
    }
};


/* giochi in uscita  */
/* giochi in uscita: filtri su categoria, nome e popolarità */
const UPCOMING_CATEGORIES = [0, 8, 9, 10];
const UPCOMING_BAD_KEYWORDS = /\b(hack|rom|fan game|fangame|parody|unauthorized|bundle)\b/i;
const UPCOMING_MIN_POPULARITY = 5;
const UPCOMING_MAX_RANGE = 60 * 60 * 24 * 366;

const mid_upcoming_games = async (req, res) => {
    const now = Math.floor(Date.now() / 1000);
    const from = req.query.from ? Number(req.query.from) : now;
    const to = req.query.to ? Number(req.query.to) : now + 60 * 60 * 24 * 90;

    if (!Number.isInteger(from) || !Number.isInteger(to) || from >= to || to - from > UPCOMING_MAX_RANGE) {
        return res.status(400).json({ success: false, error: 'Invalid date range' });
    }

    try {
        const token = await getIgdbToken();

        /* ordina per hypes: se IGDB taglia a 500 risultati, restano i più attesi */
        const body = `where first_release_date >= ${from} & first_release_date < ${to}; fields name, cover.url, first_release_date, platforms.name, category, follows, hypes; sort hypes desc; limit 500;`;

        const response = await fetch('https://api.igdb.com/v4/games', {
            method: 'POST',
            headers: {
                'Client-ID': process.env.IGDB_CLIENT_ID,
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'text/plain'
            },
            body: body
        });

        if (!response.ok) {
            throw new Error(`IGDB error: ${response.status}`);
        }

        const data = await response.json();

        const games = data
            .filter(g => g.category === undefined || g.category === null || UPCOMING_CATEGORIES.includes(g.category))
            .filter(g => !UPCOMING_BAD_KEYWORDS.test(g.name || ''))
            .map(g => ({
                id: g.id,
                name: g.name,
                image: g.cover && g.cover.url ? 'https:' + g.cover.url.replace('t_thumb', 't_cover_big') : '/images/no-cover.png',
                released: new Date(g.first_release_date * 1000).getFullYear(),
                release_timestamp: g.first_release_date,
                platforms: g.platforms ? g.platforms.map(p => p.name) : [],
                popularity: (g.hypes || 0) + (g.follows || 0)
            }))
            .filter(g => g.popularity >= UPCOMING_MIN_POPULARITY);

        res.json({ success: true, games });
    } catch (err) {
        console.error('Error IGDB upcoming:', err.message);
        res.status(500).json({ success: false, error: 'Error loading upcoming games' });
    }
};


module.exports = {mid_search, mid_search_similar, mid_search_details, mid_upcoming_games};