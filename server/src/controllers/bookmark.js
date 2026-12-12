const Bookmark = require("../models/Bookmark");
const Blog = require("../models/Blog");

// Route 32 - Get My Bookmarks
const getBookmarks = async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({
      user: req.user._id,
    })
      .populate("blog")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookmarks.length,
      data: bookmarks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Route 33 - Add Bookmark
const addBookmark = async (req, res) => {
  try {
    const blogId = req.params.blogId;

    const blog = await Blog.findById(blogId);

    if (!blog || blog.status !== "published") {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    const existingBookmark = await Bookmark.findOne({
      blog: blogId,
      user: req.user._id,
    });

    if (existingBookmark) {
      return res.status(400).json({
        success: false,
        message: "Blog already bookmarked",
      });
    }

    await Bookmark.create({
      blog: blogId,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Blog bookmarked successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Route 34 - Remove Bookmark
const removeBookmark = async (req, res) => {
  try {
    const deletedBookmark = await Bookmark.findOneAndDelete({
      blog: req.params.blogId,
      user: req.user._id,
    });

    if (!deletedBookmark) {
      return res.status(404).json({
        success: false,
        message: "Bookmark not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Bookmark removed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getBookmarks,
  addBookmark,
  removeBookmark,
};