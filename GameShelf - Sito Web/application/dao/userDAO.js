'use strict';

const  dbAsync  = require('./databaseAsyncDAO');

const userDAO = {

    /* cerca utente con mail per confronto hash pw*/
    async findByMail(mail){
        return await dbAsync.get(`SELECT id, mail, password, username, role  FROM users WHERE mail = ?`,
            [mail]
        )
    },

    /* cerca utente per id, per deserializeUser */
    async findById(id){
        return await dbAsync.get(`SELECT id, mail, username, role FROM users WHERE id = ?`,
            [id]
        )
    },

    /* nuovo utente*/
    async createUser(mail, hashPw, role, username){
        return await dbAsync.run(`INSERT INTO users (mail, password, role, username) VALUES (?, ?, ?, ?)`,
            [mail, hashPw, role, username]
        )
    },

    /* aggiorna username*/
    async updateUsername(id, username){
        return await dbAsync.run(`UPDATE users SET username = ? WHERE id = ?`,
            [username, id]
        )
    }
};

module.exports = userDAO;