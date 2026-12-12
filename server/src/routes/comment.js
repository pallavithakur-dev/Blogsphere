const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  updateComment,
  deleteComment,
} = require("../controllers/comment");

// Route 27 - Update Comment
router.put("/:id", protect, updateComment);

// Route 28 - Delete Comment
router.delete("/:id", protect, deleteComment);

module.exports = router;