const bcrypt = require('bcrypt');
const express = require('express');
const router = express.Router();
const db = require('../db');
const upload = require('../upload');

console.log("userRoutes.js Loaded");

// ================= TEST =================

router.get('/test', (req, res) => {
    res.send("User Route Working");
});

// ================= REGISTER =================

router.post('/register', async (req, res) => {

    const { name, email, password } = req.body;

    try {

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql =
            "INSERT INTO users(name,email,password) VALUES(?,?,?)";

        db.query(sql, [name, email, hashedPassword], (err) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "User Registered Successfully"
            });

        });

    } catch (err) {

        res.status(500).json(err);

    }

});

// ================= LOGIN =================

router.post('/login', (req, res) => {

    const { email, password } = req.body;

    const sql =
        "SELECT * FROM users WHERE email=?";

    db.query(sql, [email], async (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        if (result.length === 0) {

            return res.status(401).json({
                message: "Invalid Email"
            });

        }

        const user = result[0];

        const match = await bcrypt.compare(password, user.password);

        if (!match) {

            return res.status(401).json({
                message: "Invalid Password"
            });

        }

        res.json({
            message: "Login Successful",
            user
        });

    });

});

// ================= GET PROFILE =================

router.get('/profile/:id', (req, res) => {

    const id = req.params.id;

    const sql = `
        SELECT
            id,
            name,
            email,
            branch,
            semester,
            phone,
            bio,
            profile_pic
        FROM users
        WHERE id = ?
    `;

    db.query(sql, [id], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        if (result.length === 0) {

            return res.status(404).json({
                message: "User not found"
            });

        }

        res.json(result[0]);

    });

});

// ================= UPDATE PROFILE =================

router.put('/profile/:id', (req, res) => {

    const id = req.params.id;

    const {
        name,
        branch,
        semester,
        phone,
        bio
    } = req.body;

    const sql = `
        UPDATE users
        SET
            name = ?,
            branch = ?,
            semester = ?,
            phone = ?,
            bio = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            name,
            branch,
            semester,
            phone,
            bio,
            id
        ],
        (err) => {

            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                message: "Profile Updated Successfully"
            });

        }
    );

});

// ================= UPLOAD PROFILE PICTURE =================

router.post('/upload/:id', upload.single('profile'), (req, res) => {

    const id = req.params.id;

    if (!req.file) {

        return res.status(400).json({
            message: "No file selected"
        });

    }

    const filename = req.file.filename;

    const sql =
        "UPDATE users SET profile_pic=? WHERE id=?";

    db.query(sql, [filename, id], (err) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            message: "Profile Picture Uploaded Successfully",
            filename: filename
        });

    });

});
// ================= SEARCH USERS =================

router.get('/search/:keyword', (req, res) => {

    const keyword = "%" + req.params.keyword + "%";

    const sql = `
        SELECT
            id,
            name,
            email,
            profile_pic
        FROM users
        WHERE
            name LIKE ?
            OR email LIKE ?
    `;

    db.query(sql, [keyword, keyword], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(result);

    });

});
// ================= SEND FRIEND REQUEST =================

router.post('/friend-request', (req, res) => {

    const { sender_id, receiver_id } = req.body;

    if (sender_id === receiver_id) {
        return res.status(400).json({
            message: "You cannot send a friend request to yourself."
        });
    }

    const checkSql = `
        SELECT *
        FROM friend_requests
        WHERE
        (sender_id = ? AND receiver_id = ?)
        OR
        (sender_id = ? AND receiver_id = ?)
    `;

    db.query(
        checkSql,
        [sender_id, receiver_id, receiver_id, sender_id],
        (err, result) => {

            if (err) {
                return res.status(500).json(err);
            }

            if (result.length > 0) {
                return res.json({
                    message: "Friend request already exists."
                });
            }

            const insertSql = `
                INSERT INTO friend_requests
                (sender_id, receiver_id)
                VALUES (?, ?)
            `;

            db.query(
                insertSql,
                [sender_id, receiver_id],
                (err) => {

                    if (err) {
                        return res.status(500).json(err);
                    }

                    res.json({
                        message: "Friend Request Sent Successfully"
                    });

                }
            );

        }
    );

});
// ================= GET PENDING FRIEND REQUESTS =================

router.get('/friend-requests/:id', (req, res) => {

    const userId = req.params.id;

    const sql = `
        SELECT
            fr.id,
            u.id AS sender_id,
            u.name,
            u.email,
            u.profile_pic,
            fr.status
        FROM friend_requests fr
        JOIN users u
            ON fr.sender_id = u.id
        WHERE
            fr.receiver_id = ?
            AND fr.status = 'Pending'
    `;

    db.query(sql, [userId], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(result);

    });

});
// ================= ACCEPT FRIEND REQUEST =================

router.put('/friend-request/accept/:id', (req, res) => {

    const requestId = req.params.id;

    const sql = `
        UPDATE friend_requests
        SET status = 'Accepted'
        WHERE id = ?
    `;

    db.query(sql, [requestId], (err) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            message: "Friend Request Accepted"
        });

    });

});
module.exports = router;