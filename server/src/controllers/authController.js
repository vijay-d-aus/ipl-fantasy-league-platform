import jwt from "jsonwebtoken";
import User from "../models/User.js";

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
}

function authResponse(user) {
  return {
    token: signToken(user._id),
    user: { id: user._id, name: user.name, email: user.email }
  };
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: "Email is already registered." });

  const user = await User.create({ name, email, password });
  res.status(201).json(authResponse(user));
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  res.json(authResponse(user));
}

export function me(req, res) {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email } });
}
