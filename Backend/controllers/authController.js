const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { UserModel } = require("../model/UserModel");
const config = require("../config");
const AppError = require("../utils/AppError");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (user) =>
  jwt.sign({ userId: user._id.toString() }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN,
  });

const publicUser = (user) => ({ id: user._id, username: user.username, email: user.email });

// POST /api/auth/register -> creates the account and logs the user in
exports.register = async (req, res) => {
  const { username, email, password } = req.body || {};

  if (
    typeof username !== "string" ||
    !username.trim() ||
    typeof email !== "string" ||
    !EMAIL_REGEX.test(email.trim()) ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 72
  ) {
    throw new AppError("Enter a username, valid email, and password of 8–72 characters.");
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await UserModel.findOne({ email: normalizedEmail })) {
    throw new AppError("Email already registered. Please log in.", 409);
  }

  const user = await UserModel.create({
    username: username.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
  });

  res.status(201).json({
    message: "Registration successful",
    token: signToken(user),
    user: publicUser(user),
  });
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    !EMAIL_REGEX.test(email.trim()) ||
    typeof password !== "string" ||
    password.length === 0 ||
    password.length > 72
  ) {
    throw new AppError("Enter a valid email and password.");
  }

  const user = await UserModel.findOne({ email: email.trim().toLowerCase() }).select("+password");
  // Same message for "no such user" and "wrong password" on purpose.
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError("Invalid email or password.", 401);
  }

  res.status(200).json({
    message: "Login successful",
    token: signToken(user),
    user: publicUser(user),
  });
};

// GET /api/auth/me -> who is logged in? (the dashboard uses this)
exports.me = async (req, res) => {
  const user = await UserModel.findById(req.userId);
  if (!user) throw new AppError("Account not found.", 401);
  res.status(200).json({ user: publicUser(user) });
};
