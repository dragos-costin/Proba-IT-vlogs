import express from "express";
import User from "../models/User.js";
import { signToken } from "../auth/authJWT.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { fullName, phoneNumber, email, password, confirmPassword } =
      req.body || {};

    if (!fullName || !phoneNumber || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (typeof password !== "string" || password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const newUser = await User.create({
      fullName: String(fullName).trim(),
      phoneNumber: String(phoneNumber).trim(),
      email: String(email).trim().toLowerCase(),
      password,
    });

    const token = signToken(newUser._id);

    return res.status(201).json({
      token,
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        phoneNumber: newUser.phoneNumber,
        email: newUser.email,
        role: newUser.role,
        createdAt: newUser.createdAt,
        subscribedTo: newUser.subscribedTo || [],
      },
    });
  } catch (error) {
    console.error("Register error:", error);

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: errors[0], errors });
    }

    if (error.code === 11000) {
      const duplicateField = Object.keys(
        error.keyPattern || error.keyValue || {},
      )[0];
      const message =
        duplicateField === "phoneNumber"
          ? "Phone number is already registered"
          : duplicateField === "email"
            ? "Email is already registered"
            : `Duplicate value for ${duplicateField || "field"}`;
      return res.status(409).json({ error: message });
    }

    return res
      .status(500)
      .json({ error: error.message || "Server error during registration" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password",
    );

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        subscribedTo: user.subscribedTo || [],
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res
      .status(500)
      .json({ error: error.message || "Server error during login" });
  }
});

export default router;
