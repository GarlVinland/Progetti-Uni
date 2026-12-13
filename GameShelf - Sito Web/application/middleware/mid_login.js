'use strict';

const passport = require('passport');

const mailCheck = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


const mid_login = async (req, res, next) => {

    const {mail, password} = req.body;
    const mailT = mail.trim();

    if(!mail || !password){
        return res.status(400).json({error: 'Please enter both email and password'});
    }

    if(mailT === '' || password.trim() === ''){
        return res.status(400).json({error: 'Please enter both email and password'});
    }


    if(!mailCheck.test(mailT)){
        return res.status(400).json({error: 'Invalid email format'});
    }


    req.body.mail = mailT;

    passport.authenticate('local', (err, user, info) => {
        
        if(err){
            return res.status(500).json({error: 'Server error'});
        }

        if(!user){
            return res.status(401).json({error: info.message});
        }

        req.logIn(user, (err) => {
            if(err){
                return res.status(500).json({error: 'Login error'});
            }
            res.json({success: true, role: user.role});
        });
    })(req, res, next);
};

module.exports = mid_login;