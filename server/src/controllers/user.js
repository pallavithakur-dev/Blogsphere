const User = require("../models/User");
const Blog = require("../models/Blog");

// Get User Profile
const getUserProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select("-password");

        if (!user) {
            res.status(404);
            throw new Error("User not found");
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        next(error);
    }
};

// Update User Profile
const updateUserProfile = async (req, res, next) => {
    try {
        const { name, bio, profileImage } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            res.status(404);
            throw new Error("User not found");
        }

        if (name !== undefined) user.name = name;
        if (bio !== undefined) user.bio = bio;
        if (profileImage !== undefined) user.profileImage = profileImage;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                bio: user.bio,
                profileImage: user.profileImage,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
};

// Get All Authors
const getAuthors = async (req, res, next) => {
    try {
        const authors = await User.find({
            role: "user",
            isActive: true
        }).select("name email bio profileImage");

        res.status(200).json({
            success: true,
            count: authors.length,
            authors
        });

    } catch (error) {
        next(error);
    }
};

// Get Single Author
const getAuthorById = async (req, res, next) => {
    try {
        const author = await User.findOne({
            _id: req.params.id,
            isActive: true
        }).select("name bio profileImage role");

        if (!author) {
            res.status(404);
            throw new Error("Author not found");
        }

        res.status(200).json({
            success: true,
            author
        });

    } catch (error) {
        next(error);
    }
};

// Get Author Blogs
const getAuthorBlogs = async (req, res, next) => {
    try {
        const author = await User.findById(req.params.id);

        if (!author || !author.isActive) {
            res.status(404);
            throw new Error("Author not found");
        }

        const blogs = await Blog.find({
            author: req.params.id
        });

        res.status(200).json({
            success: true,
            count: blogs.length,
            blogs
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUserProfile,
    updateUserProfile,
    getAuthors,
    getAuthorById,
    getAuthorBlogs
};