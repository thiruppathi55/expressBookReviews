const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.use(express.json());

app.use(session({
    secret: "fingerprint_customer",
    resave: true,
    saveUninitialized: true
}));

// JWT auth middleware for protected customer routes
app.use("/customer/auth/*", (req, res, next) => {
    const accessToken = req.session.accessToken;

    if (!accessToken) {
        return res.status(401).json({ message: "Unauthorized: Please log in first" });
    }

    try {
        const decoded = jwt.verify(accessToken, "fingerprint_customer");
        req.user = decoded;
        next();
    } catch (err) {
        console.error("Auth Error:", err);
        return res.status(403).json({ message: "Invalid or expired token" });
    }
});

app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.get("/", (req, res) => {
    res.json({ message: "Welcome to Express Book Reviews API 🚀" });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Server is running on port ${PORT}`));
