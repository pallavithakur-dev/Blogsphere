const Blog = require("../models/Blog");
const Comment = require("../models/Comment");
const Like = require("../models/Like");
const Bookmark = require("../models/Bookmark");
const Category = require("../models/Category");
const slugify = require("../utils/slugify");


// GET ALL PUBLISHED BLOGS
// Route 11 - Get All Blogs (Search, Filter, Sort, Pagination)
const getBlogs = async (req, res, next) => {
  try {
    const {
      search,
      category,
      tag,
      sort = "newest",
      page = 1,
      limit = 6,
    } = req.query;

    // Only published blogs
    const filter = { status: "published" };

    // Search by title, excerpt and content
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by category ID or slug
    if (category) {
      let categoryDoc;

      if (/^[0-9a-fA-F]{24}$/.test(category)) {
        categoryDoc = await Category.findById(category);
      } else {
        categoryDoc = await Category.findOne({
          slug: category.toLowerCase(),
        });
      }

      filter.category = categoryDoc ? categoryDoc._id : null;
    }

    // Filter by tag
    if (tag) {
      filter.tags = tag;
    }

    // Sorting
    let sortOption = { createdAt: -1 };

    if (sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else if (sort === "mostViewed") {
      sortOption = { viewsCount: -1 };
    } else if (sort === "mostLiked") {
      sortOption = { likesCount: -1 };
    }

    // Pagination
    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(50, Math.max(1, Number(limit) || 6));

    const total = await Blog.countDocuments(filter);

    const blogs = await Blog.find(filter)
      .populate("author", "name avatar")
      .populate("category", "name slug")
      .sort(sortOption)
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    res.status(200).json({
      success: true,
      message: "Blogs fetched successfully",
      data: blogs,
      meta: {
        total,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(total / perPage),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET FEATURED BLOGS
const getFeaturedBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({
      status: "published",
      isFeatured: true,
    })
      .populate("author", "name avatar")
      .populate("category", "name slug");

    res.status(200).json({
      success: true,
      message: "Featured blogs fetched successfully",
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

// GET RECENT BLOGS
const getRecentBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ status: "published" })
      .populate("author", "name avatar")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      message: "Recent blogs fetched successfully",
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE BLOG BY SLUG
const getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({
      slug: req.params.slug,
      status: "published",
    })
      .populate("author", "name avatar bio")
      .populate("category", "name slug");

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Blog fetched successfully",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE BLOG BY ID
const getBlogById = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      status: "published",
    })
      .populate("author", "name avatar bio")
      .populate("category", "name slug");

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Blog fetched successfully",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

// INCREASE BLOG VIEWS
const increaseBlogViews = async (req, res, next) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "published",
      },
      { $inc: { viewsCount: 1 } },
      { new: true }
    );

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Blog view count updated",
      data: { viewsCount: blog.viewsCount },
    });
  } catch (error) {
    next(error);
  }
};
  // GET ALL UNIQUE TAGS
const getAllTags = async (req, res, next) => {
  try {
    const tags = await Blog.distinct("tags", {
      status: "published",
    });

    res.status(200).json({
      success: true,
      message: "Tags fetched successfully",
      data: tags.sort(),
    });
  } catch (error) {
    next(error);
  }
};
// CREATE BLOG
const createBlog = async (req, res, next) => {
  try {
    const {
      title,
      excerpt,
      content,
      category,
      tags,
      coverImage,
      status,
    } = req.body;

    // Validate required fields
    if (!title || !excerpt || !content || !category) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, excerpt, content and category",
      });
    }

    // Generate slug
    let slug = slugify(title);

    // Check duplicate slug
    const existingBlog = await Blog.findOne({ slug });

    if (existingBlog) {
      slug = `${slug}-${Date.now()}`;
    }

    // Create blog
    const blog = await Blog.create({
      title,
      slug,
      excerpt,
      content,
      category,
      tags: tags || [],
      coverImage: coverImage || "",
      status: status || "draft",
      author: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Blog created successfully",
      data: blog,
    });

  } catch (error) {
    next(error);
  }
};
// UPDATE BLOG
const updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Check blog ownership or admin role
    if (
      blog.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this blog",
      });
    }

    const { title, excerpt, content, category, tags, coverImage } = req.body;

    if (title !== undefined) {
      blog.title = title;
      blog.slug = slugify(title);
    }

    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (content !== undefined) blog.content = content;
    if (category !== undefined) blog.category = category;
    if (tags !== undefined) blog.tags = tags;
    if (coverImage !== undefined) blog.coverImage = coverImage;

    await blog.save();

    res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      data: blog,
    });

  } catch (error) {
    next(error);
  }
};
// DELETE BLOG
const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Check ownership or admin role
    if (
      blog.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this blog",
      });
    }

    // Delete related data
    await Promise.all([
      Comment.deleteMany({ blog: blog._id }),
      Like.deleteMany({ blog: blog._id }),
      Bookmark.deleteMany({ blog: blog._id }),
    ]);

    // Delete blog
    await blog.deleteOne();

    res.status(200).json({
      success: true,
      message: "Blog and related data deleted successfully",
    });

  } catch (error) {
    next(error);
  }
};
// PUBLISH BLOG
const publishBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Check ownership or admin
    if (
      blog.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to publish this blog",
      });
    }

    blog.status = "published";

    await blog.save();

    res.status(200).json({
      success: true,
      message: "Blog published successfully",
      data: blog,
    });

  } catch (error) {
    next(error);
  }
};
// UNPUBLISH BLOG
const unpublishBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Check ownership or admin
    if (
      blog.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to unpublish this blog",
      });
    }

    blog.status = "draft";

    await blog.save();

    res.status(200).json({
      success: true,
      message: "Blog unpublished successfully",
      data: blog,
    });

  } catch (error) {
    next(error);
  }
};
// GET MY ALL BLOGS
const getMyBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({
      author: req.user._id,
    })
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs,
    });

  } catch (error) {
    next(error);
  }
};
// GET MY DRAFTS
const getMyDrafts = async (req, res, next) => {
  try {
    const blogs = await Blog.find({
      author: req.user._id,
      status: "draft",
    })
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs,
    });

  } catch (error) {
    next(error);
  }
};
// GET MY BLOG STATS
const getMyBlogStats = async (req, res, next) => {
  try {
    const stats = await Blog.aggregate([
      {
        $match: {
          author: req.user._id,
        },
      },
      {
        $group: {
          _id: null,
          totalBlogs: { $sum: 1 },
          publishedBlogs: {
            $sum: {
              $cond: [{ $eq: ["$status", "published"] }, 1, 0],
            },
          },
          draftBlogs: {
            $sum: {
              $cond: [{ $eq: ["$status", "draft"] }, 1, 0],
            },
          },
          totalViews: { $sum: "$viewsCount" },
          totalLikes: { $sum: "$likesCount" },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: stats[0] || {
        totalBlogs: 0,
        publishedBlogs: 0,
        draftBlogs: 0,
        totalViews: 0,
        totalLikes: 0,
      },
    });

  } catch (error) {
    next(error);
  }
};
module.exports = {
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
};

