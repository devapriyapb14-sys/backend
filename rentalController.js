const Rental = require('../models/Rental');
const Book = require('../models/Book');
const { sendMail } = require('../utils/mailer');

exports.requestRental = async (req, res) => {
  const { bookId } = req.body;
  const book = await Book.findById(bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  if (book.isRented) return res.status(400).json({ message: 'Book is currently rented' });

  const existingRequest = await Rental.findOne({ user: req.user._id, book: bookId, status: { $in: ['requested','approved'] } });
  if (existingRequest) return res.status(400).json({ message: 'You already have a request for this book' });

  const rental = new Rental({ user: req.user._id, book: bookId, status: 'requested' });
  await rental.save();
  res.status(201).json(rental);
};

// Admin approves rental: set dueDate (e.g., 14 days by default)
exports.approveRental = async (req, res) => {
  const { id } = req.params; // rental id
  const rental = await Rental.findById(id).populate('book user');
  if (!rental) return res.status(404).json({ message: 'Rental not found' });
  if (rental.status !== 'requested') return res.status(400).json({ message: 'Rental not in requested state' });

  const dueDays = Number(process.env.RENTAL_DAYS || 14);
  rental.status = 'approved';
  rental.approvedAt = new Date();
  rental.dueDate = new Date(Date.now() + dueDays * 24 * 60 * 60 * 1000);
  await rental.save();

  // mark book rented
  rental.book.isRented = true;
  await rental.book.save();

  // optionally email user
  try {
    await sendMail({
      to: rental.user.email,
      subject: `Your rental for "${rental.book.title}" is approved`,
      text: `Your rental has been approved. Due date: ${rental.dueDate.toISOString().slice(0,10)}`
    });
  } catch (err) {
    console.warn('Email failed:', err.message);
  }

  res.json(rental);
};

exports.returnRental = async (req, res) => {
  const { id } = req.params;
  const rental = await Rental.findById(id).populate('book user');
  if (!rental) return res.status(404).json({ message: 'Rental not found' });
  if (rental.status !== 'approved' && rental.status !== 'overdue') return res.status(400).json({ message: 'Rental not in approved/overdue state' });

  rental.status = 'returned';
  rental.returnedAt = new Date();
  await rental.save();

  rental.book.isRented = false;
  await rental.book.save();

  res.json(rental);
};

exports.listUserRentals = async (req, res) => {
  const rentals = await Rental.find({ user: req.user._id }).populate('book');
  res.json(rentals);
};

// admin: list all rentals
exports.listAllRentals = async (req, res) => {
  const rentals = await Rental.find().populate('book user');
  res.json(rentals);
};
