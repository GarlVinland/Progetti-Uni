'use strict';

const bcrypt = require('bcrypt');
const userDAO = require('../dao/userDAO');

const saltRounds = 10;

const mailCheck = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const mid_register = async (req, res) => {

    const ADMIN_CODE = process.env.ADMIN_CODE;

    const { reg_mail, reg_password, confirm_password, admin_code } = req.body;

    if (!reg_mail || !reg_password || !confirm_password){
        return res.status(400).json({ error: 'Compile all fields' });
    }

    if (reg_password !== confirm_password){
        return res.status(400).json({ error: 'Password do not match' });
    }


    if(!mailCheck.test(reg_mail)){
        return res.status(400).json({ error: 'Invalid email format. Email should be: user@example.com' });
    }

    if(reg_password.length < 6){
        return res.status(400).json({ error: 'Password must be at least 6 character' });
    }

    if(!/[A-Z]/.test(reg_password)){
        return res.status(400).json({ error: 'Password must contain at least one uppercase letter' });
    }

    if(!/[0-9]/.test(reg_password)){
        return res.status(400).json({ error: 'Password must contain at least one digit number' });
    }

    let role;
    if(admin_code === ADMIN_CODE){
        role = 'admin';
    } else {
        role = 'user';
    }

    try {
        const hash = await bcrypt.hash(reg_password, saltRounds);

        const randomD = Math.floor(1000 + Math.random() * 9000);
        const defU = `user${randomD}`;



        await userDAO.createUser(reg_mail, hash, role, defU);
        res.json({success: true, role});
    } catch(err) {
        if (err.message && err.message.includes("UNIQUE")){
            return res.status(409).json({error: "This email already exist"});
        }
        res.status(500).json({error: "Server error"});
    }
};

module.exports = mid_register;