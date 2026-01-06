import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: String,
    age: Number,
    place: String,
    email: { type: String, unique: true },
    phone: String,
    education: String,
    password: String,
    isBlocked: { type: Boolean, default: false },
    role: { type: String, default: "user" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);