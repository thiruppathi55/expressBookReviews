const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

/* ---------- Task 6 (Register User) ---------- */
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    if (isValid(username)) {
        return res.status(409).json({ message: "Username already exists" });
    }

    users.push({ username, password });
    return res.status(200).json({ message: "User registered successfully" });
});

/* ---------- Task 10 (Get all books using async/await + Axios) ---------- */
public_users.get('/', async (req, res) => {
    try {
        const response = await axios.get("http://localhost:5000/booksdata");
        return res.status(200).json(response.data);
    } catch (error) {
        console.error("Error fetching books:", error.message);
        return res.status(500).json({ message: "Error retrieving book list" });
    }
});

// helper route so Axios can get local data
public_users.get('/booksdata', (req, res) => {
    return res.status(200).json(books);
});

/* ---------- Task 11 (Get book by ISBN using async/await + Axios) ---------- */
public_users.get('/isbn/:isbn', async (req, res) => {
    const isbn = req.params.isbn;
    try {
        const response = await axios.get("http://localhost:5000/booksdata");
        const allBooks = response.data;

        if (allBooks[isbn]) {
            return res.status(200).json(allBooks[isbn]);
        } else {
            return res.status(404).json({ message: "Book not found" });
        }
    } catch (error) {
        console.error("Error fetching book by ISBN:", error.message);
        return res.status(500).json({ message: "Error retrieving book details" });
    }
});

/* ---------- Task 12 (Get books by Author using async/await + Axios) ---------- */
public_users.get('/author/:author', async (req, res) => {
    try {
        const authorParam = req.params.author.toLowerCase().trim();
        const response = await axios.get("http://localhost:5000/booksdata");
        const allBooks = response.data;

        const filteredBooks = Object.values(allBooks).filter(book =>
            book.author.toLowerCase().trim() === authorParam
        );

        if (filteredBooks.length > 0) {
            return res.status(200).json(filteredBooks);
        } else {
            return res.status(404).json({ message: "No books found for this author." });
        }
    } catch (error) {
        console.error("Error fetching books by author:", error.message);
        return res.status(500).json({ message: "Error retrieving books by author" });
    }
});

/* ---------- ✅ Task 13 (Get books by Title using async/await + Axios) ---------- */
public_users.get('/title/:title', async (req, res) => {
    try {
        const titleParam = req.params.title.toLowerCase().trim();
        const response = await axios.get("http://localhost:5000/booksdata");
        const allBooks = response.data;

        const filteredBooks = Object.values(allBooks).filter(book =>
            book.title.toLowerCase().trim() === titleParam
        );

        if (filteredBooks.length > 0) {
            return res.status(200).json(filteredBooks);
        } else {
            return res.status(404).json({ message: "No books found with this title." });
        }
    } catch (error) {
        console.error("Error fetching books by title:", error.message);
        return res.status(500).json({ message: "Error retrieving books by title" });
    }
});

/* ---------- Get reviews ---------- */
public_users.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn.toString();
    if (books[isbn]) {
        res.status(200).json(books[isbn].reviews);
    } else {
        res.status(404).json({ message: "Book not found." });
    }
});

module.exports.general = public_users;
