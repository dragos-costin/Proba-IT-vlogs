import 'dotenv/config'
import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import jwt from "jsonwebtoken"
import User from "./models/User.js"
import authRoutes from "./routes/authRoutes.js"
import userRoutes from "./routes/userRoutes.js"
import vlogRoutes from "./routes/vlogRoutes.js"
import { protect } from "./auth/authJWT.js"

const app = express()
const PORT = 3000

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes);
app.use('/api/user', protect, userRoutes);
app.use('/api/vlogs', protect, vlogRoutes);

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.listen(PORT, () => {
    console.log('No errors, probably')
})