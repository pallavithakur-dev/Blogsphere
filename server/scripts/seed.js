const mongoose = require("mongoose");
require("dotenv").config();

const Category = require("../src/models/Category");
const Blog = require("../src/models/Blog");
const User = require("../src/models/User");

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected for Seeding");

    // Find an existing user to act as blog author
    let author = await User.findOne();

    if (!author) {
      console.log("No user found. Please register a user first.");
      process.exit(1);
    }

    // Clear existing categories and blogs
    // await Blog.deleteMany({});
    // await Category.deleteMany({});

    // Create 5 categories
    const categories = await Category.insertMany([
      {
        name: "Technology",
        slug: "technology",
        description: "Latest technology and innovations",
      },
      {
        name: "Programming",
        slug: "programming",
        description: "Programming tutorials and coding",
      },
      {
        name: "Lifestyle",
        slug: "lifestyle",
        description: "Lifestyle and daily living",
      },
      {
        name: "Education",
        slug: "education",
        description: "Education and learning",
      },
      {
        name: "Travel",
        slug: "travel",
        description: "Travel experiences and guides",
      },
    ]);

    // Create 10 sample blogs
    const blogs = [
      {
        title: "Future of Artificial Intelligence",
        slug: "future-of-artificial-intelligence",
        excerpt: "Explore the future of AI technology.",
        content: "Artificial Intelligence is changing the world...",
        author: author._id,
        category: categories[0]._id,
        tags: ["AI", "Technology"],
        status: "published",
        isFeatured: true,
      },
      {
        title: "Getting Started with JavaScript",
        slug: "getting-started-with-javascript",
        excerpt: "Learn the basics of JavaScript.",
        content: "JavaScript is one of the most popular programming languages...",
        author: author._id,
        category: categories[1]._id,
        tags: ["JavaScript", "Coding"],
        status: "published",
      },
      {
        title: "Healthy Habits for Daily Life",
        slug: "healthy-habits-for-daily-life",
        excerpt: "Simple habits for a healthier lifestyle.",
        content: "Healthy habits improve our quality of life...",
        author: author._id,
        category: categories[2]._id,
        tags: ["Health", "Lifestyle"],
        status: "published",
      },
      {
        title: "Why Learning Never Stops",
        slug: "why-learning-never-stops",
        excerpt: "The importance of lifelong learning.",
        content: "Learning is a continuous process...",
        author: author._id,
        category: categories[3]._id,
        tags: ["Education", "Learning"],
        status: "published",
      },
      {
        title: "Beautiful Places to Visit in India",
        slug: "beautiful-places-to-visit-in-india",
        excerpt: "Discover amazing travel destinations.",
        content: "India has many beautiful destinations...",
        author: author._id,
        category: categories[4]._id,
        tags: ["Travel", "India"],
        status: "published",
      },
      {
        title: "Understanding Node.js",
        slug: "understanding-nodejs",
        excerpt: "An introduction to Node.js.",
        content: "Node.js allows JavaScript to run outside the browser...",
        author: author._id,
        category: categories[1]._id,
        tags: ["Node.js", "Backend"],
        status: "published",
      },
      {
        title: "How Technology Changes Education",
        slug: "how-technology-changes-education",
        excerpt: "Technology is transforming modern education.",
        content: "Digital tools have changed education...",
        author: author._id,
        category: categories[0]._id,
        tags: ["Technology", "Education"],
        status: "published",
      },
      {
        title: "Planning Your First Trip",
        slug: "planning-your-first-trip",
        excerpt: "Useful tips for planning your first journey.",
        content: "Travel planning makes journeys easier...",
        author: author._id,
        category: categories[4]._id,
        tags: ["Travel", "Planning"],
        status: "published",
      },
      {
        title: "Introduction to React",
        slug: "introduction-to-react",
        excerpt: "Learn the fundamentals of React.",
        content: "React is a JavaScript library for building user interfaces...",
        author: author._id,
        category: categories[1]._id,
        tags: ["React", "Frontend"],
        status: "draft",
      },
      {
        title: "Building Better Daily Routines",
        slug: "building-better-daily-routines",
        excerpt: "Create productive daily routines.",
        content: "A good daily routine helps improve productivity...",
        author: author._id,
        category: categories[2]._id,
        tags: ["Lifestyle", "Productivity"],
        status: "published",
      },
    ];

    await Blog.insertMany(blogs);

    console.log("5 Categories inserted successfully!");
    console.log("10 Blogs inserted successfully!");

    process.exit(0);
  } catch (error) {
    console.error("Seeding Error:", error);
    process.exit(1);
  }
};

seedData();