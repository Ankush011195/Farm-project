import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  reference: { type: String, unique: true },

  product: { type: String, required: true },
  quantityKg: { type: Number, required: true, min: 1 },
  pricePerKg: { type: Number, required: true },  // server khud set karta hai
  total: { type: Number, required: true },        // server khud nikalta hai

  frequency: { type: String, enum: ['once', 'weekly'], default: 'once' },
  deliveryType: { type: String, enum: ['delivery', 'pickup'], required: true },
  area: { type: String, required: true },
  address: { type: String },                      // pickup mein khali

  name: { type: String, required: true },
  phone: { type: String, required: true },
  isBusiness: { type: Boolean, default: false },
  businessType: { type: String },
  note: { type: String },

  // Admin
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'delivered', 'cancelled'],
    default: 'pending'
  }
}, { timestamps: true })

// Reference number: FM-26-X7K2Q9 jaisa (random, taaki do orders ka number kabhi na takraye)
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
orderSchema.pre('save', async function () {
  if (this.reference) return
  const year = new Date().getFullYear().toString().slice(-2)
  let code = ''
  for (let i = 0; i < 6; i++) code += CHARS[Math.floor(Math.random() * CHARS.length)]
  this.reference = `FM-${year}-${code}`
})

export default mongoose.model('Order', orderSchema)