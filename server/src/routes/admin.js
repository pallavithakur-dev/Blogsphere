const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const {
  getAdminStats,
  getAdminUsers,
  updateUserRole,
  updateUserStatus,
  getAdminBlogs,
  toggleFeaturedBlog,
  deleteAdminBlog,
} = require("../controllers/admin");

const {
  getInquiries,
  updateInquiryStatus,
} = require("../controllers/inquiry");

// All admin routes require login + admin role
router.use(protect, authorize("admin"));

router.get("/stats", getAdminStats);

router.get("/users", getAdminUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/status", updateUserStatus);

router.get("/blogs", getAdminBlogs);
router.patch("/blogs/:id/feature", toggleFeaturedBlog);
router.delete("/blogs/:id", deleteAdminBlog);

// Admin inquiry routes
router.get("/inquiries", getInquiries);
router.patch("/inquiries/:id/status", updateInquiryStatus);

module.exports = router;