const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

const {
  getBlogs,
  getFeaturedBlogs,
  getRecentBlogs,
  getBlogBySlug,
  getBlogById,
  increaseBlogViews,
  getAllTags,
  createBlog,
  updateBlog,
  deleteBlog,
  publishBlog,
  unpublishBlog,
  getMyBlogs,
  getMyDrafts,
  getMyBlogStats,
} = require("../controllers/blog");
const {
  likeBlog,
  unlikeBlog,
  getLikeStatus,
} = require("../controllers/like");
const {
  getComments,
  createComment,
} = require("../controllers/comment");

// Route 11 - Get all published blogs
router.get("/", getBlogs);

// Route 12 - Featured blogs
router.get("/featured", getFeaturedBlogs);

// Route 13 - Recent blogs
router.get("/recent", getRecentBlogs);

//all tags-->
router.get("/tags", getAllTags);

// Create Blog (Protected Route)
router.post("/", protect, createBlog);

router.put("/:id", protect, updateBlog);

// Delete Blog (Protected Route)
router.delete("/:id", protect, deleteBlog);

// Publish Blog (Protected Route)
router.patch("/:id/publish", protect, publishBlog);

// Unpublish Blog (Protected Route)
router.patch("/:id/unpublish", protect, unpublishBlog);

// Get My All Blogs (Protected Route)
router.get("/my/all", protect, getMyBlogs);

// Get My Drafts (Protected Route)
router.get("/my/drafts", protect, getMyDrafts);

// Get My Blog Stats (Protected Route)
router.get("/my/stats", protect, getMyBlogStats);

// Route 25 - Get Comments
router.get("/:id/comments", getComments);

// Route 26 - Add Comment
router.post("/:id/comments", protect, createComment);

// Route 29 - Like Blog
router.post("/:id/like", protect, likeBlog);

// Route 30 - Unlike Blog
router.delete("/:id/like", protect, unlikeBlog);

// Route 31 - Get Like Status
router.get("/:id/like-status", protect, getLikeStatus);

// Route 14 - Blog by slug
router.get("/slug/:slug", getBlogBySlug);

// Route 16 - Increase blog views
router.post("/:id/view", increaseBlogViews);

// Route 15 - Blog by ID
router.get("/:id", getBlogById);

module.exports = router;