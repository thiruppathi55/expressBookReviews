const express = require('express');
const jwt = require('jsonwebtoken');
const books = require("./booksdb.js");

const regd_users = express.Router();

let users = [];

/* ---------- Helper Functions ---------- */

// Check if username exists
const isValid = (username) => {
    return users.some(user => user.username === username);
};

// Authenticate user credentials
const authenticatedUser = (username, password) => {
    return users.some(user => user.username === username && user.password === password);
};

/* ---------- Task 7: User Login ---------- */
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    if (!authenticatedUser(username, password)) {
        return res.status(401).json({ message: "Invalid username or password" });
    }

    // Generate JWT token
    const accessToken = jwt.sign({ username }, "fingerprint_customer", { expiresIn: '1h' });

    // Save to session
    req.session.accessToken = accessToken;

    return res.status(200).json({
        message: "Login successful",
        token: accessToken
    });
});

/* ---------- Task 8: Add or Modify a Book Review ---------- */
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review;
    const username = req.user.username; // username from JWT

    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }

    if (!review) {
        return res.status(400).json({ message: "Review text is required" });
    }

    // Add or modify the user's review
    books[isbn].reviews[username] = review;

    return res.status(200).json({
        message: "Review added/updated successfully",
        reviews: books[isbn].reviews
    });
});

/* ---------- Task 9: Delete a Book Review ---------- */
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.user.username;
    const book = books[isbn];

    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }

    if (book.reviews[username]) {
        delete book.reviews[username];
        return res.status(200).json({
            message: "Review deleted successfully",
            reviews: book.reviews
        });
    } else {
        return res.status(404).json({ message: "No review found for this user to delete" });
    }
});

/* ---------- Export ---------- */
module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
