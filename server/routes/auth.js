import express from 'express'
import rateLimit from 'express-rate-limit'
import { login } from '../controllers/authController.js'
// import { login, register } from '../controllers/authController.js'

const router = express.Router()

// Ek IP se 15 minute mein sirf 10 galat login try. Sahi login ginti mein nahi aate.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again in a few minutes.' }
})

// Register band hai, admin pehle se bana hua hai.
// Kabhi naya admin banana ho to ise kuch der ke liye wapas on karo (upar wala import bhi).
// router.post('/register', register)

router.post('/login', loginLimiter, login)

export default router