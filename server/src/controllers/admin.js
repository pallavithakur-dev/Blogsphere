const User = require("../models/User");
const Blog = require("../models/Blog");
const Comment = require("../models/Comment");
const Like = require("../models/Like");
const Bookmark = require("../models/Bookmark");
const ContactMessage = require("../models/ContactMessage");

// Route 41 - Admin Stats
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBlogs = await Blog.countDocuments();
    const publishedBlogs = await Blog.countDocuments({ status: "published" });
    const drafts = await Blog.countDocuments({ status: "draft" });
    const totalComments = await Comment.countDocuments();
    const newInquiries = await ContactMessage.countDocuments({ status: "new" });

    res.status(200).json({
      success: true,
      message: "Admin statistics fetched successfully",
      data: {
        totalUsers,
        totalBlogs,
        publishedBlogs,
        drafts,
        totalComments,
        newInquiries,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Route 42 - Get All Users
const getAdminUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Route 43 - Change User Role
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be user or admin",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.role = role;
    await user.save();
    // Remove password from response
const safeUser = user.toObject();
delete safeUser.password;

    res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: safeUser,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Route 44 - Suspend / Activate User
const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `User ${isActive ? "activated" : "suspended"} successfully`,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// Route 45 - Get All Blogs
const getAdminBlogs = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const blogs = await Blog.find(filter)
      .populate("author", "name email")
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "All blogs fetched successfully",
      data: blogs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Route 46 - Toggle Featured Blog
const toggleFeaturedBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    blog.isFeatured = !blog.isFeatured;

    await blog.save();

    res.status(200).json({
      success: true,
      message: "Blog featured status updated",
      data: blog,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Route 47 - Force Delete Blog
const deleteAdminBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    await Comment.deleteMany({ blog: blog._id });
    await Like.deleteMany({ blog: blog._id });
    await Bookmark.deleteMany({ blog: blog._id });

    await blog.deleteOne();

    res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAdminStats,
  getAdminUsers,
  updateUserRole,
  updateUserStatus,
  getAdminBlogs,
  toggleFeaturedBlog,
  deleteAdminBlog,
};