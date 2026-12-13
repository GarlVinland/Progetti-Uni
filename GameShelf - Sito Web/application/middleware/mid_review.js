'use strict';

const reviewDAO = require('../dao/reviewDAO');

/* aggiunta recensione e validazione campi */
const mid_review_add = async (req, res) => {
    const {game_id, game_name, game_image, text, rating} = req.body;
    const user_id = req.user.id;
    const mail = req.user.mail;


    if(!text || !rating){
        return res.status(400).json({error: 'Missing field'});
    }

    if(rating < 1 || rating > 5){
        return res.status(400).json({error: 'Enter valid mark'});
    }

    try {
        const result = await reviewDAO.addReview({
            user_id, mail, game_id, game_name, game_image, text, rating
        });

        if (result.changes === 0) {
            return res.status(409).json({ error: 'You already reviewed this game' });
        }

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error saving' });
    }

};

/* recupera le recensioni per la dashboard admin + conteggio */ 
const mid_review_get = async (req, res) =>{
    try {
        const reviews = await reviewDAO.getAllWithFlags();
        res.render("pages/dashboard", { user: req.user, reviews });
    } catch (err) {
        res.status(500).json({ error: 'Error db' });
    }
};


/* elimina una recensione dal db*/
const mid_review_remove = async (req, res) =>{
    const {id} = req.params;
    try {
        await reviewDAO.removeReview(id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    }
};

//alt+96
/* segnala una recensione solo una volta a utente e non le proprie*/ 
const mid_review_flag = async (req, res) => {
    const {id} = req.params;
    const user_id = req.user.id;

    try {
        const review = await reviewDAO.getReviewOwner(id);

        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }

        if (review.user_id === user_id) {
            return res.status(403).json({ error: 'You cannot flag your own review' });
        }

        const result = await reviewDAO.addFlag(id, user_id);

        if (result.changes === 0) {
            return res.status(409).json({ error: 'You already flagged this review' });
        }

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error flagging review' });
    }
}

/* recupera lista dei soli giochi con recensioni*/ 
const mid_get_review_games = async (req, res) => {
    
    try{
        const games = await reviewDAO.getReviewGames();
        return res.json({success: true, games: games || []});

    } catch (err){
        console.error('Error fetching reviewd games: ', err);
        return res.status(500).json({success: false, error: 'Error while getting games'});
    }
}


/* pagian per renensioni di un gioco */
const mid_game_reviews_page = async (req, res) => {
    const { gameId } = req.params;
    let user_id = -1;
    if (req.user) {
        user_id = req.user.id;
    }

    try {
        const reviews = await reviewDAO.getReviewByGame(gameId, user_id);
        const gameName = reviews.length > 0 ? reviews[0].game_name : "Game";
        
        res.render("pages/rev_single_game", { user: req.user, reviews, gameName });
    } catch (err) {
        console.error(`Error fetching reviews page for game ${gameId}: `, err);
        res.status(500).json({ error: 'Error loading page' });
    }
};



module.exports = {mid_review_add, mid_review_get, mid_review_remove, mid_review_flag, mid_get_review_games, mid_game_reviews_page};