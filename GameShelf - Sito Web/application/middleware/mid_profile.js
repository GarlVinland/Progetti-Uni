'use strict';

const userDAO = require('../dao/userDAO');


const mid_profile_get = (req, res) => {
    res.render('pages/profile', { user: req.user });
};


/*cambio nome utente*/
const mid_profile_update = async (req, res) => {
    const user_id = req.user.id;
    const { username } = req.body;

    if (!username || username.trim() === '') {
        return res.status(400).json({ error: 'Username cannot be empty' });
    }

    const cleanUsername = username.trim();

    try {
        await userDAO.updateUsername(user_id, cleanUsername);
        
        req.user.username = username.trim();

        req.user.username = cleanUsername;

        res.json({ success: true });
    } catch (err) {
        console.error('Error updating profile:', err);
        res.status(500).json({ error: 'Error updating profile' });
    }
};

module.exports = { mid_profile_get, mid_profile_update };