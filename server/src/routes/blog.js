const express = require("express");
const router = express.Router();

const {
  getBlogs,
  getFeaturedBlogs,
  getRecentBlogs,
  getBlogBySlug,
  getBlogById,
  increaseBlogViews,
  getAllTags
} = require("../controllers/blog");

// Route 11 - Get all published blogs
router.get("/", getBlogs);

// Route 12 - Featured blogs
router.get("/featured", getFeaturedBlogs);

// Route 13 - Recent blogs
router.get("/recent", getRecentBlogs);

//all tags-->
router.get("/tags", getAllTags);

// Route 14 - Blog by slug
router.get("/slug/:slug", getBlogBySlug);

// Route 16 - Increase blog views
router.post("/:id/view", increaseBlogViews);

// Route 15 - Blog by ID
router.get("/:id", getBlogById);

module.exports = router;