const mongoose = require('mongoose');

const rentalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  status: { type: String, enum: ['requested', 'approved', 'rejected', 'returned', 'overdue'], default: 'requested' },
  requestedAt: { type: Date, default: Date.now },
  approvedAt: Date,
  dueDate: Date,
  returnedAt: Date
});

module.exports = mongoose.model('Rental', rentalSchema);
