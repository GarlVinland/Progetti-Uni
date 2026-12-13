'use strict';


/* blocca le richieste di utenti non autenticati*/
const mid_protect = (req, res, next) => {

    if(!req.isAuthenticated()){
        return res.status(401).json({ error: 'Not Authorized'});
    }
    
    next();
    
}


/* consente l'accesso solo agli admin*/
const mid_admin = (req, res, next) => {
    if(!req.isAuthenticated()){
        return res.status(401).json({ error: 'Not Authorized'});
    }

    if(req.user.role !== 'admin'){
        return res.status(403).json({ error: 'Access negated'});
    }

    next();
}


/* logout e termina la sessione passport distruggendo la sessione e rimuovendo il cookie */
const mid_logout = (req, res) => {
    req.logout((err) => {
        if(err){
            return res.status(500).json({error: 'logout error'});
        }

        req.session.destroy(() => {
            res.clearCookie('connect.sid');
            res.json({success: true});
        });
    });
}


/* impedisce al browser di salvare in cache pagine*/
const mid_cache = (req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    next();
}

module.exports = {mid_protect, mid_admin, mid_logout, mid_cache};