import express from "express";
import mongoose from "mongoose";
import Vlog from "../models/Vlog.js";
import cloudinary from "../config/cloudinary.js";
import { generateUploadSignature } from "../config/cloudinary.js";
import { deleteVideo } from "../config/cloudinary.js";

const router = express.Router();

router.get("/upload-signature", (req, res) => {
  try {
    const uploadParams = generateUploadSignature("vlogs");
    res.status(200).json(uploadParams);
  } catch (error) {
    console.error("Error generating Cloudinary signature:", error);
    res.status(500).json({ error: "Could not generate upload signature" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, description, videoUrl, publicId, placeholderPhoto, tags } =
      req.body || {};

    const vlog = await Vlog.create({
      author: req.user._id,
      title,
      description,
      videoUrl,
      publicId,
      placeholderPhoto: placeholderPhoto?.trim() || undefined,
      tags,
    });

    await vlog.populate("author", "fullName role");

    res.status(201).json({ vlog });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: errors[0], errors });
    }

    console.error("Error in POST /api/vlogs:", error);
    res.status(500).json({ error: "Server error while creating vlog" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { tag, search, sort = "newest", page = 1, limit = 10 } = req.query;

    const filter = {};

    if (tag) {
      const normalizedTag = String(tag)
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase();
      if (normalizedTag) {
        filter.tags = normalizedTag;
      }
    }

    if (search && String(search).trim()) {
      const escapedSearch = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else if (sort === "popular") {
      sortOption = { views: -1, createdAt: -1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [vlogs, totalVlogs] = await Promise.all([
      Vlog.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .populate("author", "fullName role subscribers"),
      Vlog.countDocuments(filter),
    ]);

    res.status(200).json({
      vlogs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalVlogs,
        totalPages: Math.ceil(totalVlogs / limitNum),
      },
    });
  } catch (error) {
    console.error("Error in GET /api/vlogs:", error);
    res.status(500).json({ error: "Server error while loading vlogs" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid vlog ID format" });
    }

    const vlog = await Vlog.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true },
    )
      .populate("author", "fullName role subscribers")
      .populate("comments.user", "fullName");

    if (!vlog) {
      return res.status(404).json({ error: "Vlog not found" });
    }

    res.status(200).json({ vlog });
  } catch (error) {
    console.error("Error in GET /api/vlogs/:id:", error);
    res.status(500).json({ error: "Server error while loading vlog" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid vlog ID format" });
    }

    const vlog = await Vlog.findById(id);
    if (!vlog) {
      return res.status(404).json({ error: "Vlog not found" });
    }

    if (!vlog.author.equals(req.user._id)) {
      return res
        .status(403)
        .json({ error: "Not authorized to edit this vlog" });
    }

    const { title, description, tags } = req.body || {};

    if (
      title === undefined &&
      description === undefined &&
      tags === undefined
    ) {
      return res.status(400).json({
        error:
          "Provide at least one field to update (title, description, or tags)",
      });
    }

    if (title !== undefined) vlog.title = title;
    if (description !== undefined) vlog.description = description;
    if (tags !== undefined) vlog.tags = tags;

    await vlog.save();

    await vlog.populate([
      { path: "author", select: "fullName role" },
      { path: "comments.user", select: "fullName" },
    ]);

    res.status(200).json({ vlog });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: errors[0], errors });
    }

    console.error("Error in PATCH /api/vlogs/:id:", error);
    res.status(500).json({ error: "Server error while updating vlog" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid vlog ID format" });
    }

    const vlog = await Vlog.findById(id);
    if (!vlog) {
      return res.status(404).json({ error: "Vlog not found" });
    }

    const isOwner = vlog.author.equals(req.user._id);
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this vlog" });
    }

    await deleteVideo(vlog.publicId);
    await vlog.deleteOne();

    res.status(200).json({ message: "Vlog deleted successfully" });
  } catch (error) {
    console.error("Error in DELETE /api/vlogs/:id:", error);
    res.status(500).json({ error: "Server error while deleting vlog" });
  }
});

router.post("/:id/like", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid vlog ID format" });
    }

    const vlog = await Vlog.findById(id);
    if (!vlog) {
      return res.status(404).json({ error: "Vlog not found" });
    }

    const alreadyLiked = vlog.likes.some((userId) =>
      userId.equals(req.user._id),
    );

    const update = alreadyLiked
      ? { $pull: { likes: req.user._id } }
      : { $addToSet: { likes: req.user._id } };

    const updatedVlog = await Vlog.findByIdAndUpdate(id, update, { new: true });

    res.status(200).json({
      liked: !alreadyLiked,
      likeCount: updatedVlog.likeCount,
    });
  } catch (error) {
    console.error("Error in POST /api/vlogs/:id/like:", error);
    res.status(500).json({ error: "Server error while toggling like" });
  }
});

router.post("/:id/comments", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid vlog ID format" });
    }

    const vlog = await Vlog.findById(id);
    if (!vlog) {
      return res.status(404).json({ error: "Vlog not found" });
    }

    const { text } = req.body || {};

    vlog.comments.push({
      user: req.user._id,
      text,
    });

    await vlog.save();
    await vlog.populate("comments.user", "fullName");

    const newComment = vlog.comments[vlog.comments.length - 1];

    res.status(201).json({
      comment: newComment,
      commentCount: vlog.commentCount,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: errors[0], errors });
    }

    console.error("Error in POST /api/vlogs/:id/comments:", error);
    res.status(500).json({ error: "Server error while adding comment" });
  }
});

router.delete("/:id/comments/:commentId", async (req, res) => {
  try {
    const { id, commentId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(commentId)
    ) {
      return res
        .status(400)
        .json({ error: "Invalid vlog or comment ID format" });
    }

    const vlog = await Vlog.findById(id);
    if (!vlog) {
      return res.status(404).json({ error: "Vlog not found" });
    }

    const comment = vlog.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const isCommentAuthor = comment.user.equals(req.user._id);
    const isVlogOwner = vlog.author.equals(req.user._id);
    const isAdmin = req.user.role === "admin";

    if (!isCommentAuthor && !isVlogOwner && !isAdmin) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this comment" });
    }

    comment.deleteOne();
    await vlog.save();

    res.status(200).json({
      message: "Comment deleted successfully",
      commentCount: vlog.commentCount,
    });
  } catch (error) {
    console.error("Error in DELETE /api/vlogs/:id/comments/:commentId:", error);
    res.status(500).json({ error: "Server error while deleting comment" });
  }
});

export default router;
