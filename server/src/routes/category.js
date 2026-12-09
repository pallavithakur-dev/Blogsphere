const express = require("express");
const router = express.Router();

const {
  getCategories,
  getCategoryBySlug,
} = require("../controllers/category");

// GET all categories
router.get("/", getCategories);

// GET category by slug
router.get("/:slug", getCategoryBySlug);

module.exports = router;