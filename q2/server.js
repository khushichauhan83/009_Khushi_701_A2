const express = require('express');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

// Middlewares
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// Session setup with file store
app.use(session({
    store: new FileStore({}),
    secret: 'mySecretKey',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 60000 } // 1 min for testing
}));

// Dummy user for login
const USER = { username: 'admin', password: '1234' };

// Routes
app.get('/', (req, res) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    res.render('login', { error: null });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === USER.username && password === USER.password) {
        req.session.user = username;
        return res.redirect('/dashboard');
    }
    res.render('login', { error: 'Invalid credentials' });
});

app.get('/dashboard', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/');
    }
    res.render('dashboard', { user: req.session.user });
});

app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) throw err;
        res.redirect('/');
    });
});

// Start server
app.listen(2000, () => {
    console.log('Server running on http://localhost:2000');
});
