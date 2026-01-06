import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },

  author: {
    type: String,
    default: "Unknown",
  },

  publicationYear: Number,

  genre: String,

  isbn: {
    type: String,
    required: true,
    unique: true,
  },

  img: {
    type: String,
    required: true,   // 👈 FRONTEND needs this
  },

  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

  isRented: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Book = mongoose.model("Book", bookSchema);
export default Book;
