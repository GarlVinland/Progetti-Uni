'use strict';

const playlistDAO = require('../dao/playlistDAO');


/*creazione nuova playlist*/
const mid_playlist_create = async (req, res) => {
    const {name} = req.body;
    const user_id = req.user.id;

    if(!name || name.trim() === ''){
        return res.status(400).json({error: 'You cant leave empty field for playlist name'});
    }

    if(name.length > 30){
        return res.status(400).json({error: 'Playlist name is too long'});
    }

    try {
        await playlistDAO.create(user_id, name.trim());
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error creating your playlist' });
    }

};


/*ritorna tutte le playlist dell'utente e i giochi contenuti al loro interno*/
const mid_playlist_get = async (req, res) => {
    const user_id = req.user.id;

    try {
        const playlists = await playlistDAO.getByUserId(user_id);

        await Promise.all(playlists.map(async (p) => {
            try {
                p.games = await playlistDAO.getGamesByPlaylistId(p.id);
            } catch (err) {
                p.games = [];
            }
        }));

        res.render('pages/library', { user: req.user, playlists });
    } catch (err) {
        res.status(500).json({ error: 'Error from db' });
    }

};



/*aggiunge un gioco alla playlist*/
const mid_playlist_add_game = async (req, res) => {
    const {playlist_id, game_id, game_name, game_image, released, summary, platforms} = req.body;
    const user_id = req.user.id;

    try {
        const playlist = await playlistDAO.getByIdAndUser(playlist_id, user_id);
        if (!playlist) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        let platformsStr;

        if(typeof platforms === 'object' && platforms !== null){
            platformsStr = JSON.stringify(platforms);
        } else {
            platformsStr = platforms || [];
        }

        await playlistDAO.addGame({ 
            playlist_id, 
            game_id, 
            game_name, 
            game_image ,
            released: released || '',
            summary: summary || '',
            platforms: platformsStr
        });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error adding game' });
    }

};





/*rimuove un gioco dalla playlist*/
const mid_playlist_remove_game = async (req, res) => {
    const {playlist_id, game_id} = req.body;
    const user_id = req.user.id;

    try {
        const playlist = await playlistDAO.getByIdAndUser(playlist_id, user_id);
        if (!playlist) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        await playlistDAO.removeGame(playlist_id, game_id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error removing game' });
    }

};



/*elimina intera playlist*/
const mid_playlist_remove = async (req, res) => {
    const {id} = req.params;
    const user_id = req.user.id;

    try {
        await playlistDAO.deletePlaylist(id, user_id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error deleting playlist' });
    }
};


/*ritorna le playlist dell'utente*/
const mid_playlist_list = async (req, res) => {
    const user_id = req.user.id;
    const {game_id} = req.query;

    try {
        const playlists = await playlistDAO.getByUserId(user_id);

        if (game_id && playlists.length > 0) {
            await Promise.all(playlists.map(async (p) => {
                p.has_game = await playlistDAO.hasGame(p.id, game_id);
            }));
        }

        res.json({ success: true, playlists });
    } catch (err) {
        res.status(500).json({ error: 'Error from db' });
    }
};


module.exports = { mid_playlist_create, mid_playlist_get,  mid_playlist_add_game, mid_playlist_remove_game, mid_playlist_remove, mid_playlist_list}