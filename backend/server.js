import 'dotenv/config'
import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import jwt from "jsonwebtoken"
import User from "./models/User.js"
import authRoutes from "./routes/authRoutes.js"
import userRoutes from "./routes/userRoutes.js"

const app = express()
const PORT = 3000

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.listen(PORT, () => {
    console.log('merge ma prostule')
})