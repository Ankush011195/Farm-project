import express from 'express'
import rateLimit from 'express-rate-limit'
import { sendMessage, getMessages, markAsRead } from '../controllers/contactController.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

// Ek IP se ghante mein max 10 messages
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many messages from this network. Please try again later.' }
})

router.post('/', contactLimiter, sendMessage)
router.get('/', authMiddleware, getMessages)
router.put('/:id', authMiddleware, markAsRead)

export default router
