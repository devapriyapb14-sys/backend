const Book = require('../models/Book');
const Rental = require('../models/Rental');

exports.addBook = async (req, res) => {
  const { title, author, publicationYear, genre, isbn } = req.body;
  const existing = await Book.findOne({ isbn });
  if (existing) return res.status(400).json({ message: 'Book with this ISBN exists' });
  const book = new Book({ title, author, publicationYear, genre, isbn, addedBy: req.user._id });
  await book.save();
  res.status(201).json(book);
};

exports.listBooks = async (req, res) => {
  // newest 20 random books per SRS: pick latest 20; optional random sample
  const books = await Book.find().sort({ createdAt: -1 }).limit(20);
  res.json(books);
};

exports.getBook = async (req, res) => {
  const { id } = req.params;
  const book = await Book.findById(id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json(book);
};

exports.updateBook = async (req, res) => {
  const { id } = req.params;
  const book = await Book.findByIdAndUpdate(id, req.body, { new: true });
  res.json(book);
};

exports.deleteBook = async (req, res) => {
  const { id } = req.params;
  await Book.findByIdAndDelete(id);
  // Also delete rentals referencing it (optional)
  await Rental.deleteMany({ book: id });
  res.json({ message: 'Book deleted' });
};

// Admin can toggle isRented status manually
exports.setRentedStatus = async (req, res) => {
  const { id } = req.params;
  const { isRented } = req.body;
  const book = await Book.findByIdAndUpdate(id, { isRented }, { new: true });
  res.json(book);
};
