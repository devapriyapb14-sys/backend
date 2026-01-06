const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const generateToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
};

exports.signup = async (req, res) => {
  const { name, place, age, email, education, phone, password, acceptTerms } = req.body;
  if (!acceptTerms) return res.status(400).json({ message: 'You must accept terms' });
  if (!email || !password || !name) return res.status(400).json({ message: 'Missing required fields' });

  let user = await User.findOne({ email });
  if (user) return res.status(400).json({ message: 'User already exists' });

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  user = new User({ name, place, age, email, education, phone, password: hash });
  await user.save();
  const token = generateToken(user);
  res.status(201).json({ token, user: { id: user._id, email: user.email, name: user.name } });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
  const token = generateToken(user);
  res.json({ token, user: { id: user._id, email: user.email, name: user.name, role: user.role } });
};