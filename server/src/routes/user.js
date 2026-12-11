const express = require("express");
const router = express.Router();

const {
    getUserProfile,
    updateUserProfile,
    getAuthors,
    getAuthorById,
    getAuthorBlogs
} = require("../controllers/user");

const { protect } = require("../middleware/authMiddleware");

// User Profile Routes
router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, updateUserProfile);

// Author Routes
router.get("/authors", getAuthors);
router.get("/authors/:id/blogs", getAuthorBlogs);
router.get("/authors/:id", getAuthorById);

module.exports = router;