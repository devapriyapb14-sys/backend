import Book from "../models/Book.js";
import express from "express";
import User from "../models/User.js";
import { auth, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Get all users
router.get("/users", auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users", error: err.message });
  }
});

// Block a user
router.put("/users/:id/block", auth, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: true },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: "User blocked successfully", user });
  } catch (err) {
    res.status(500).json({ message: "Failed to block user", error: err.message });
  }
});

// Unblock a user
router.put("/users/:id/unblock", auth, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: false },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: "User unblocked successfully", user });
  } catch (err) {
    res.status(500).json({ message: "Failed to unblock user", error: err.message });
  }
});
// Add a book (admin only)
router.post("/books", auth, adminOnly, async (req, res) => {
    try {
      const { title, author, category, price } = req.body;
  
      // Create new book
      const newBook = new Book({ title, author, category, price });
      await newBook.save();
  
      res.status(201).json({ message: "Book added successfully", book: newBook });
    } catch (err) {
      res.status(500).json({ message: "Failed to add book", error: err.message });
    }
  });
  
  

  
  export default router;
  