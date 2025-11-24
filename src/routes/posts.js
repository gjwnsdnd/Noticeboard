const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Middleware: require login
const requireLogin = (req, res, next) => {
    if (!req.session.user) return res.redirect('/');
    next();
};

// Helper: check admin
const isAdmin = (req) => req.session.user && req.session.user.email === 'admin@example.com';

// List posts with pagination and optional title search
router.get('/', (req, res) => {
    const board = req.query.board === 'notice' ? 'notice' : 'free';
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;
    const search = req.query.q ? `%${req.query.q}%` : '%';

    const countQuery = 'SELECT COUNT(*) AS count FROM posts WHERE board_type = ? AND title LIKE ?';
    db.query(countQuery, [board, search], (err, countResult) => {
        if (err) throw err;
        const total = countResult[0].count;
        const totalPages = Math.ceil(total / limit);

        const query = 'SELECT p.*, u.user_name FROM posts p LEFT JOIN users u ON p.user_id = u.user_id WHERE p.board_type = ? AND p.title LIKE ? ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
        db.query(query, [board, search, limit, offset], (err, results) => {
            if (err) throw err;
            res.render('posts_list', {
                title: board === 'notice' ? '공지사항' : '자유 게시판',
                user: req.session.user,
                posts: results,
                currentPage: page,
                totalPages: totalPages,
                board: board,
                q: req.query.q || ''
            });
        });
    });
});

// View a post (increments views)
router.get('/view/:id', (req, res) => {
    const { id } = req.params;
    const updateQuery = 'UPDATE posts SET views = views + 1 WHERE post_id = ?';
    db.query(updateQuery, [id], (err) => {
        if (err) throw err;
        const query = 'SELECT p.*, u.user_name FROM posts p LEFT JOIN users u ON p.user_id = u.user_id WHERE p.post_id = ?';
        db.query(query, [id], (err, results) => {
            if (err) throw err;
            if (results.length === 0) return res.status(404).send('Post not found');
            const post = results[0];
            res.render('post_view', {
                title: post.board_type === 'notice' ? '공지사항' : '자유 게시판',
                user: req.session.user,
                post: post
            });
        });
    });
});

// New post form
router.get('/new', requireLogin, (req, res) => {
    const board = req.query.board === 'notice' ? 'notice' : 'free';
    if (board === 'notice' && !isAdmin(req)) return res.status(403).send('Only admin can create notices');
    res.render('post_form', { title: board === 'notice' ? '공지사항' : '자유 게시판', user: req.session.user, post: null, board });
});

// Create post
router.post('/new', requireLogin, (req, res) => {
    const { title, content, board } = req.body;
    const boardType = board === 'notice' ? 'notice' : 'free';
    if (boardType === 'notice' && !isAdmin(req)) return res.status(403).send('Only admin can create notices');

    const query = 'INSERT INTO posts (board_type, title, content, user_id) VALUES (?, ?, ?, ?)';
    const userId = req.session.user ? req.session.user.user_id : null;
    db.query(query, [boardType, title, content, userId], (err, results) => {
        if (err) throw err;
        res.redirect(`/posts?board=${boardType}`);
    });
});

// Edit form
router.get('/edit/:id', requireLogin, (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM posts WHERE post_id = ?';
    db.query(query, [id], (err, results) => {
        if (err) throw err;
        if (results.length === 0) return res.status(404).send('Post not found');
        const post = results[0];
        if (post.user_id !== req.session.user.user_id && !isAdmin(req)) return res.status(403).send('Forbidden');
        res.render('post_form', { title: post.board_type === 'notice' ? '공지사항' : '자유 게시판', user: req.session.user, post: post, board: post.board_type });
    });
});

// Update post
router.post('/edit/:id', requireLogin, (req, res) => {
    const { id } = req.params;
    const { title, content } = req.body;
    const select = 'SELECT * FROM posts WHERE post_id = ?';
    db.query(select, [id], (err, results) => {
        if (err) throw err;
        if (results.length === 0) return res.status(404).send('Post not found');
        const post = results[0];
        if (post.user_id !== req.session.user.user_id && !isAdmin(req)) return res.status(403).send('Forbidden');
        const update = 'UPDATE posts SET title = ?, content = ? WHERE post_id = ?';
        db.query(update, [title, content, id], (err2) => {
            if (err2) throw err2;
            res.redirect(`/posts/view/${id}`);
        });
    });
});

// Delete post
router.get('/delete/:id', requireLogin, (req, res) => {
    const { id } = req.params;
    const select = 'SELECT * FROM posts WHERE post_id = ?';
    db.query(select, [id], (err, results) => {
        if (err) throw err;
        if (results.length === 0) return res.status(404).send('Post not found');
        const post = results[0];
        if (post.user_id !== req.session.user.user_id && !isAdmin(req)) return res.status(403).send('Forbidden');
        const del = 'DELETE FROM posts WHERE post_id = ?';
        db.query(del, [id], (err2) => {
            if (err2) throw err2;
            res.redirect(`/posts?board=${post.board_type}`);
        });
    });
});

module.exports = router;
