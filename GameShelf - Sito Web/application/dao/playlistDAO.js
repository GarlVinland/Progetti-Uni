'use strict';

const  dbAsync  = require('./databaseAsyncDAO');

const playlistDao = {

    /* nuova playlist per utente*/
    async create(user_id, name) {
        return await dbAsync.run(
            `INSERT INTO playlists(user_id, name) VALUES (?, ?)`,
            [user_id, name]
        );
    },

    /* tutte le playlist utente dalla più recente */
    async getByUserId(user_id) {
        return await dbAsync.all(
            `SELECT * FROM playlists WHERE user_id = ? ORDER BY timestmp DESC`,
            [user_id]
        );
    },

    /* tutti i giochi di una playlist*/
    async getGamesByPlaylistId(playlist_id) {
        return await dbAsync.all(
            `SELECT * FROM playlists_game WHERE playlist_id = ? ORDER BY timestmp DESC`,
            [playlist_id]
        );
    },

    /* controllo appartenenza playlist a utente*/
    async getByIdAndUser(id, user_id) {
        return await dbAsync.get(
            `SELECT * FROM playlists WHERE id = ? AND user_id = ?`,
            [id, user_id]
        );
    },

    /* aggiunta gioco a playlist*/
    async addGame({ playlist_id, game_id, game_name, game_image, released, summary, platforms }) {
        return await dbAsync.run(
            `INSERT OR IGNORE INTO playlists_game (playlist_id, game_id, game_name, game_image, released, summary, platforms) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [playlist_id, game_id, game_name, game_image, released, summary, platforms]
        );
    },

    /* rimuove gioco da playlist */
    async removeGame(playlist_id, game_id) {
        return await dbAsync.run(
            `DELETE FROM playlists_game WHERE playlist_id = ? AND game_id = ?`,
            [playlist_id, game_id]
        );
    },
    /* rimuove  playlist */
    async deletePlaylist(id, user_id) {
        return await dbAsync.run(
            `DELETE FROM playlists WHERE id = ? AND user_id = ?`,
            [id, user_id]
        );
    },

    /* vero o falso se il gioco è in playlist */
    async hasGame(playlist_id, game_id) {
        const row = await dbAsync.get(
            `SELECT 1 FROM playlists_game WHERE playlist_id = ? AND game_id = ?`,
            [playlist_id, game_id]
        );

        if (row) {
            return true;
        }
        return false;
    }
};

module.exports = playlistDao;