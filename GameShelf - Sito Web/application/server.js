'use strict';

/* import */
const express = require('express');
const path = require('path');
const session = require('express-session');
const passport = require('passport');


/* carico da file .env le informazioni da non lasciare in chiaro */
const {loadEnvFile} = require('node:process');
try{
    loadEnvFile('key.env');
}catch(err){
    console.error(err);
}
const port = process.env.PORT || 3000;



/*import per databse e middleware*/
require('./database');
require('./middleware/mid_auth')(passport);

const mid_login = require('./middleware/mid_login');
const mid_register = require('./middleware/mid_register');
const {mid_search, mid_search_similar, mid_search_details, mid_upcoming_games} = require('./middleware/mid_search');
const {mid_protect, mid_admin, mid_logout, mid_cache} = require('./middleware/mid_protect');
const {mid_review_add, mid_review_get, mid_review_remove, mid_review_flag, mid_get_review_games, mid_game_reviews_page} = require('./middleware/mid_review');
const {mid_playlist_create, mid_playlist_get, mid_playlist_add_game, mid_playlist_remove_game, mid_playlist_remove, mid_playlist_list} = require('./middleware/mid_playlist');
const {mid_game_prices} = require('./middleware/mid_prices');
const {mid_profile_get, mid_profile_update} = require('./middleware/mid_profile');


/* configurazione express */
const app = express();

app.set("view engine", "ejs");                      //crea istanza
app.set("views", path.join(__dirname, "views"));    //percorso assoluto 

/* rende pubblica cartella public per poter accedere ai js, css*/
app.use(express.static(path.join(__dirname, "public")));
app.use(mid_cache);

/* middleware per richieste*/
app.use(express.json());                            //per formato json
app.use(express.urlencoded({extended: false}));     //per formato tradizionale

/* gestisce cookie sessione */ 
app.use(session({
    secret: process.env.SESSION_SECRET || 'segreto',
    resave: false,
    saveUninitialized: false
}));

/* collega passport a express e indica di usare sessioni per ricordare i loggati */ 
app.use(passport.initialize());
app.use(passport.session());


/*-------------------------pagine pubbliche statiche---------------------------------*/

// se si mette solo / nell'url reindirizza a /home
app.get("/", (req, res) => {
    res.redirect("/home");
});

app.get("/pages/home", (req, res) => {
    res.render("pages/home", { user: req.user || null });
});

app.get("/pages/about", (req, res) => {
    res.render("pages/about");
});



app.get("/pages/signin", (req, res) => {
    res.render("pages/signin");
});

app.get("/pages/signup", (req, res) => {
    res.render("pages/signup");
});

app.get("/pages/gameinfo", (req, res) => {
    res.render("pages/gameinfo");
});



/*-----------------------pagine pubbliche con logica-------------------------------------*/

//ricerca
app.get("/pages/search", mid_search);

//accesso
app.post("/auth/login", mid_login);
app.post("/auth/register", mid_register);
app.post("/auth/logout", mid_logout);


app.get("/api/games/upcoming", mid_upcoming_games);


/*----------------------rotte protette--------------------------------------------------*/

//dashboard
app.get("/pages/dashboard", mid_protect, mid_admin, mid_review_get);


//recensioni
app.get("/pages/review", mid_protect, (req, res) => {
    res.render("pages/review");
})
app.post("/api/reviews/reject/:id", mid_protect, mid_admin, mid_review_remove);
app.post("/api/reviews/flag/:id", mid_protect, mid_review_flag);
app.post("/api/reviews/add", mid_protect, mid_review_add);


//route playlist
app.get('/pages/library', mid_protect, mid_playlist_get);
app.get('/api/playlist/list', mid_protect, mid_playlist_list);

app.post('/api/playlist/create', mid_protect, mid_playlist_create);
app.post('/api/playlist/game/add', mid_protect, mid_playlist_add_game);
app.post('/api/playlist/game/remove', mid_protect, mid_playlist_remove_game);

app.delete('/api/playlist/:id', mid_protect, mid_playlist_remove);


//giochi singoli e simili
app.get("/api/games/:id/similar", mid_search_similar);

//prezzi
app.get("/api/games/prices", mid_protect, mid_game_prices);

//dettagli completi di un gioco
app.get("/api/games/details/:id", mid_search_details);

//pagina recensioni
app.get("/pages/reviews", mid_protect, (req, res) => {
    res.render("pages/rev_page");
});
app.get('/pages/reviews/:gameId', mid_protect, mid_game_reviews_page);
app.get('/api/reviews/games', mid_protect, mid_get_review_games);


//profilo privato
app.get("/pages/profile", mid_protect, mid_profile_get);
app.post("/api/user/profile", mid_protect, mid_profile_update);


/*-------------------- catch-all ------------------------------------------------------*/

//generale per copiare url
app.get("/*path", (req, res) => {
    res.render("index", {user: req.user || null});
});


//attivazione 
app.listen(port, () => {
    console.log(`Listening on http://localhost:${port}`);
});