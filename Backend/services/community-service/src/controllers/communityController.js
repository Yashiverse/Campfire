const mongoose = require("mongoose");
const CommunityPost = require("../models/CommunityPost");

const createPost = async (req, res) => {
  try {
    const { content, category } = req.body;

    if (!content) {
      return res.status(400).json({
        message: "Post content is required.",
      });
    }

    if (
      category !== undefined &&
      !["discussion", "idea", "help", "showcase"].includes(category)
    ) {
      return res.status(400).json({
        message: "Invalid post category.",
      });
    }

    const post = await CommunityPost.create({
      author: req.user._id,
      content,
      category,
    });

    res.status(201).json({
      message: "Post created successfully.",
      post,
    });
  } catch (error) {
    res.status(500).json({
      message: "Post creation failed.",
      error: error.message,
    });
  }
};

const getAllPosts = async (req, res) => {
  try {
    const posts = await CommunityPost.find().sort({ createdAt: -1 });

    res.status(200).json({ posts });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch posts.",
      error: error.message,
    });
  }
};

const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid post ID.",
      });
    }

    const post = await CommunityPost.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    res.status(200).json({ post });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch post.",
      error: error.message,
    });
  }
};

const updatePost = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid post ID.",
      });
    }

    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not allowed to update this post.",
      });
    }

    const allowedFields = ["content", "category"];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        post[field] = req.body[field];
      }
    }

    if (
      req.body.category !== undefined &&
      !["discussion", "idea", "help", "showcase"].includes(
        req.body.category
      )
    ) {
      return res.status(400).json({
        message: "Invalid post category.",
      });
    }

    if (
      req.body.content !== undefined &&
      !req.body.content.trim()
    ) {
      return res.status(400).json({
        message: "Post content cannot be empty.",
      });
    }

    await post.save();

    res.status(200).json({
      message: "Post updated successfully.",
      post,
    });
  } catch (error) {
    res.status(500).json({
      message: "Post update failed.",
      error: error.message,
    });
  }
};

const deletePost = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid post ID.",
      });
    }

    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not allowed to delete this post.",
      });
    }

    await post.deleteOne();

    res.status(200).json({
      message: "Post deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Post deletion failed.",
      error: error.message,
    });
  }
};

module.exports = {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
};