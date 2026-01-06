const User = require("../models/User");
const Book = require("../models/Book");
const Rental = require("../models/Rental");



// Get all users
exports.getAllUsers = async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
};

// Block user
exports.blockUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { blocked: true },
    { new: true }
  ).select("-password");

  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User blocked", user });
};

// Unblock user
exports.unblockUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { blocked: false },
    { new: true }
  ).select("-password");

  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User unblocked", user });
};

// Admin view all rentals
exports.getAllRentals = async (req, res) => {
  const rentals = await Rental.find()
    .populate("book")
    .populate("user", "-password");

  res.json(rentals);
};

// Admin add book
exports.addBook = async (req, res) => {
  const { title, author, publicationYear, genre, isbn } = req.body;

  const existing = await Book.findOne({ isbn });
  if (existing) return res.status(400).json({ message: "ISBN already exists" });

  const book = new Book({
    title,
    author,
    publicationYear,
    genre,
    isbn,
    addedBy: req.user._id,
  });

  await book.save();
  res.status(201).json(book);
};

// Admin delete book
exports.deleteBook = async (req, res) => {
  await Book.findByIdAndDelete(req.params.id);
  res.json({ message: "Book deleted" });
};