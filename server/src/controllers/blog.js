const Blog = require("../models/Blog");

// GET ALL PUBLISHED BLOGS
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

    const filter = { status: "published" };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
      ];
    }

    if (category) filter.category = category;
    if (tag) filter.tags = tag;

    let sortOption = { createdAt: -1 };

    if (sort === "oldest") sortOption = { createdAt: 1 };
    if (sort === "popular") sortOption = { viewsCount: -1 };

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


module.exports = {
  getBlogs,
  getFeaturedBlogs,
  getRecentBlogs,
  getBlogBySlug,
  getBlogById,
  increaseBlogViews,
  getAllTags,
};