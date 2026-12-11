import express from 'express'
import rateLimit from 'express-rate-limit'
import { submitOrder, getOrders, updateOrderStatus } from '../controllers/orderController.js'
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router()

// Ek IP se ghante mein max 10 orders, spam rokne ke liye
const orderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many orders from this network. Please try again later.' }
})

router.post('/', orderLimiter, submitOrder)            // public: order form
router.get('/', authMiddleware, getOrders)             // admin: list
router.put('/:id', authMiddleware, updateOrderStatus)  // admin: status badlo

export default router