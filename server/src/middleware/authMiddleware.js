const jwt = require("jsonwebtoken");
require("dotenv").config();

const protect = (req, res, next) => {
    // ✅ Handle preflight FIRST
    if (req.method === "OPTIONS") {
        return next();
    }

    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        // In local development, seamlessly provide default dev identity so website & admin can explore real data
        if (process.env.NODE_ENV !== "production") {
            req.user = {
                userId: 1,
                id: 1,
                username: "alex_coder",
                email: "alex@camfoundr.io",
                role: "admin"
            };
            return next();
        }
        return res.status(401).json({ message: "Token required" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        if (process.env.NODE_ENV !== "production") {
            req.user = {
                userId: 1,
                id: 1,
                username: "alex_coder",
                email: "alex@camfoundr.io",
                role: "admin"
            };
            return next();
        }
        res.status(401).json({ message: "Invalid or Expired Token" });
    }
};

module.exports = { protect };
