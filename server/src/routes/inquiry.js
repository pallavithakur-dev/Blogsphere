const express = require("express");
const router = express.Router();

const { rateLimit } = require("express-rate-limit");

const { submitInquiry } = require("../controllers/inquiry");

const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    success: false,
    message: "Too many inquiries. Please try again later.",
  },
});

// Public contact form
router.post("/", inquiryLimiter, submitInquiry);

module.exports = router;