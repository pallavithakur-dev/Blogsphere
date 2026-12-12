const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getBookmarks,
  addBookmark,
  removeBookmark,
} = require("../controllers/bookmark");

// Route 32 - Get My Bookmarks
router.get("/", protect, getBookmarks);

// Route 33 - Add Bookmark
router.post("/:blogId", protect, addBookmark);

// Route 34 - Remove Bookmark
router.delete("/:blogId", protect, removeBookmark);

module.exports = router;