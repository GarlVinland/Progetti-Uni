'use strict';

const dbAsync = require('./databaseAsyncDAO');

const reviewDao = {

    /* inserisce una recensione*/
    async addReview({ user_id, mail, game_id, game_name, game_image, text, rating }) {
        return await dbAsync.run(
            `INSERT OR IGNORE INTO reviews (user_id, mail, game_id, game_name, game_image, text, rating)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [user_id, mail, game_id, game_name, game_image, text, rating]
        );
    },

    /* recensioni segnalate*/
    async getAllWithFlags() {
        return await dbAsync.all(
            `SELECT reviews.id, reviews.user_id, reviews.game_id, reviews.game_name, reviews.game_image,
                reviews.text, reviews.rating, reviews.timestmp, users.username,
                (SELECT COUNT(*) FROM review_flags WHERE review_flags.review_id = reviews.id) AS flag_count
             FROM reviews
             LEFT JOIN users ON reviews.user_id = users.id
             ORDER BY flag_count DESC, reviews.timestmp DESC`
        );
    },

    /* elimina una recensione */
    async removeReview(id) {
        return await dbAsync.run('DELETE FROM reviews WHERE id = ?', [id]);
    },

    /* id dell'autore di una recensione */
    async getReviewOwner(id) {
        return await dbAsync.get('SELECT user_id FROM reviews WHERE id = ?', [id]);
    },

    /* segnala recensione */
    async addFlag(review_id, user_id) {
        return await dbAsync.run(
            `INSERT OR IGNORE INTO review_flags (review_id, user_id) VALUES (?, ?)`,
            [review_id, user_id]
        );
    },

    /* recupera giochi recensiti */
    async getReviewGames() {
        return await dbAsync.all(
            `SELECT game_id,
                MAX(game_name) AS game_name,
                MAX(game_image) AS game_image,
                COUNT(id) AS review_count,
                AVG(rating) AS avg_rating
             FROM reviews
             GROUP BY game_id
             ORDER BY review_count DESC`
        );
    },

    /* recupera di chi è la recensione e se è stata segnalata */
    async getReviewByGame(gameId, user_id = -1) {
        return await dbAsync.all(
            `SELECT reviews.id, reviews.user_id, reviews.game_id, reviews.game_name, reviews.game_image,
                reviews.text, reviews.rating, reviews.timestmp, users.username,
                (SELECT COUNT(*) FROM review_flags WHERE review_flags.review_id = reviews.id) AS flag_count,
                EXISTS(SELECT 1 FROM review_flags WHERE review_flags.review_id = reviews.id AND review_flags.user_id = ?) AS flagged_by_me
             FROM reviews
             LEFT JOIN users ON reviews.user_id = users.id
             WHERE reviews.game_id = ?
             ORDER BY reviews.timestmp DESC`,
            [user_id, gameId]
        );
    }
};

module.exports = reviewDao;