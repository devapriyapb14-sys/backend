import express from "express";
import Book from "../models/Book.js";
import { auth, adminOnly } from "../middleware/auth.js";

const router = express.Router();

/* ===============================
   ADD BOOK (ADMIN ONLY)
   =============================== */
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const {
      title,
      author,
      publicationYear,
      genre,
      isbn,
      img,               // 👈 ADD
    } = req.body;

    // Validation
    if (!title || !isbn || !img) {
      return res.status(400).json({
        message: "Title, ISBN and Image are required",
      });
    }

    // Check duplicate ISBN
    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({
        message: "Book with this ISBN already exists",
      });
    }

    // Create book
    const newBook = await Book.create({
      title,
      author,
      publicationYear,
      genre,
      isbn,
      img,               // 👈 SAVE IMAGE
      addedBy: req.user._id,
    });

    res.status(201).json(newBook);
  } catch (err) {
    res.status(500).json({
      message: "Failed to add book",
      error: err.message,
    });
  }
});

/* ===============================
   UPDATE BOOK (ADMIN ONLY)
   =============================== */
router.put("/:id", auth, adminOnly, async (req, res) => {
  try {
    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedBook) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.json(updatedBook);
  } catch (err) {
    res.status(500).json({
      message: "Failed to update book",
      error: err.message,
    });
  }
});

/* ===============================
   DELETE BOOK (ADMIN ONLY)
   =============================== */
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const deletedBook = await Book.findByIdAndDelete(req.params.id);

    if (!deletedBook) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.json({
      message: "Book deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: "Failed to delete book",
      error: err.message,
    });
  }
});

/* ===============================
   GET ALL BOOKS (PUBLIC)
   =============================== */
router.get("/", async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch books",
      error: err.message,
    });
  }
});

/* ===============================
   GET SINGLE BOOK (PUBLIC)  👈 ADD
   =============================== */
router.get("/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.json(book);
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch book",
      error: err.message,
    });
  }
});

export default router;
