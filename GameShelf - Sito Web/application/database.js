'use strict';

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    /*per funzoinamento delete on cascade*/
    db.run('PRAGMA foreign_keys = ON');

    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        mail TEXT UNIQUE,
        password TEXT,
        username TEXT,
        role TEXT DEFAULT 'user'
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS playlists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name VARCHAR(30) NOT NULL,
        timestmp TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS playlists_game (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        playlist_id INTEGER NOT NULL,
        game_id VARCHAR(50) NOT NULL,
        game_name VARCHAR(50) NOT NULL,
        game_image TEXT,
        released TEXT,
        summary TEXT,
        platforms TEXT,
        timestmp TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(playlist_id, game_id),
        FOREIGN KEY(playlist_id) REFERENCES playlists(id) ON DELETE CASCADE
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        mail TEXT NOT NULL,
        game_id VARCHAR(50) NOT NULL,
        game_name VARCHAR(50) NOT NULL,
        game_image TEXT,
        text TEXT NOT NULL,
        rating INTEGER CHECK(rating >= 1 AND rating <= 5),
        timestmp TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, game_id),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS review_flags(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        review_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        timestmp TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(review_id, user_id),
        FOREIGN KEY(review_id) REFERENCES reviews(id) ON DELETE CASCADE,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )`);

});


module.exports = db;