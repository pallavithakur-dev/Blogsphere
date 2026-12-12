const Like = require("../models/Like");
const Blog = require("../models/Blog");

// Route 29 - Like Blog
const likeBlog = async (req, res) => {
  try {
    const blogId = req.params.id;

    const blog = await Blog.findById(blogId);

    if (!blog || blog.status !== "published") {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    const existingLike = await Like.findOne({
      blog: blogId,
      user: req.user._id,
    });

    if (existingLike) {
      return res.status(400).json({
        success: false,
        message: "You already liked this blog",
      });
    }

    await Like.create({
      blog: blogId,
      user: req.user._id,
    });

    await Blog.findByIdAndUpdate(blogId, {
      $inc: { likesCount: 1 },
    });

    res.status(201).json({
      success: true,
      message: "Blog liked successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Route 30 - Unlike Blog
const unlikeBlog = async (req, res) => {
  try {
    const blogId = req.params.id;

    const deletedLike = await Like.findOneAndDelete({
      blog: blogId,
      user: req.user._id,
    });

    if (!deletedLike) {
      return res.status(404).json({
        success: false,
        message: "Like not found",
      });
    }

    await Blog.findByIdAndUpdate(blogId, {
      $inc: { likesCount: -1 },
    });

    res.status(200).json({
      success: true,
      message: "Like removed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Route 31 - Get Like Status
const getLikeStatus = async (req, res) => {
  try {
    const like = await Like.findOne({
      blog: req.params.id,
      user: req.user._id,
    });

    res.status(200).json({
      success: true,
      liked: !!like,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  likeBlog,
  unlikeBlog,
  getLikeStatus,
};