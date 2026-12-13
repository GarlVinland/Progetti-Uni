'use strict';

const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const userDAO = require("../dao/userDAO");


module.exports = (passport) => {
    /* crea nuova strategia, si inizlializza all'avvio e viene richiamata da mid_login */ 
    /*usernameField: 'mail'  di default passport cerca lo username, ma nel progetto ho mail */ 
    passport.use(new LocalStrategy({ usernameField: 'mail' }, async(mail, password, done) => {

        /* controllo mail */
        try{
            const user = await userDAO.findByMail(mail);
            if(!user){
                return done(null, false, {message: 'Email not found'});
            }

            const match = await bcrypt.compare(password, user.password);
            if(!match){
                return done(null, false, {message: 'Wrong password'});
            }

            return done(null, user);
        }catch(err){
            return done(err)
        }
    }));

        /* effettiva crezione della sessione */ 
        passport.serializeUser((user, done) => done(null, user.id));


        /* chiamato ad ogni richiesta http per req.user, confronta l'id nel db con quello del cookie*/
        passport.deserializeUser(async (id, done) => {
            try{
                const user = await userDAO.findById(id);
                done(null, user);
            }catch (err){
                done(err, null);
            }
        });
};