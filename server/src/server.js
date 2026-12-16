const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const morgan = require("morgan");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");
const blogRoutes = require("./routes/blog");
const categoryRoutes = require("./routes/category");
const userRoutes = require("./routes/user");
const authRoutes = require("./routes/auth");
const commentRoutes = require("./routes/comment");
const bookmarkRoutes = require("./routes/bookmark");
const adminRoutes = require("./routes/admin");
const inquiryRoutes = require("./routes/inquiry");
dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

// Health Check API
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "BlogSphere Server is running"
    });
});

// API Routes
app.use("/api/v1/blogs", blogRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/comments", commentRoutes);
app.use("/api/v1/bookmarks", bookmarkRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/inquiries", inquiryRoutes);

// 404 Middleware
app.use(notFound);

// Error Handler
app.use(errorHandler);

// Server Configuration
const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
           console.log(`BlogSphere Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server Startup Failed:", error.message);
        process.exit(1);
    }
};

startServer();