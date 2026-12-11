import Order from '../models/Order.js'

// Price sirf server pe tay hota hai. Frontend jo bheje, uspe bharosa nahi.
// Badalna ho to Render ke environment variables mein PRICE_PER_KG daal do.
const PRICE_PER_KG = Number(process.env.PRICE_PER_KG) || 85
const BUSINESS_TYPES = ['Shop', 'Restaurant / hotel', 'Wholesale']

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

// Customer ka order save karo (public, login nahi chahiye)
export const submitOrder = async (req, res) => {
  try {
    const body = req.body || {}

    // Honeypot: bots chhupa hua field bhar dete hain. Unhe nakli success dikha do, save mat karo.
    if (body.website) {
      return res.status(201).json({ message: 'Order received', reference: 'FM-00-000000' })
    }

    const quantityKg = Number(body.quantityKg)
    const frequency = body.frequency === 'weekly' ? 'weekly' : 'once'
    const deliveryType = body.deliveryType === 'pickup' ? 'pickup' : 'delivery'
    const area = str(body.area, 100)
    const address = str(body.address, 300)
    const name = str(body.name, 80)
    const phone = str(body.phone, 10)
    const note = str(body.note, 500)
    const isBusiness = body.isBusiness === true
    const businessType = isBusiness ? str(body.businessType, 40) : ''

    if (!Number.isFinite(quantityKg) || quantityKg < 1 || quantityKg > 500) {
      return res.status(400).json({ message: 'Please enter a quantity between 1 and 500 kg' })
    }
    if (!area || !name) {
      return res.status(400).json({ message: 'Please fill all required fields' })
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ message: 'Please enter a valid 10-digit WhatsApp number' })
    }
    if (deliveryType === 'delivery' && address.length < 5) {
      return res.status(400).json({ message: 'Please enter your delivery address' })
    }
    if (isBusiness && !BUSINESS_TYPES.includes(businessType)) {
      return res.status(400).json({ message: 'Please choose your business type' })
    }

    const total = Math.round(quantityKg * PRICE_PER_KG)

    // Reference kabhi takra jaye (bahut kam chance) to 3 baar dobara try karo
    let order
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        order = new Order({
          product: 'English Cucumber',
          quantityKg,
          pricePerKg: PRICE_PER_KG,
          total,
          frequency,
          deliveryType,
          area,
          address: deliveryType === 'delivery' ? address : '',
          name,
          phone,
          isBusiness,
          businessType,
          note
        })
        await order.save()
        break
      } catch (err) {
        if (err.code !== 11000 || attempt === 2) throw err
      }
    }

    res.status(201).json({ message: 'Order received', reference: order.reference, total: order.total })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Admin: saare orders dekho, chaho to status se filter karo (?status=pending)
export const getOrders = async (req, res) => {
  try {
    const { status } = req.query
    const filter = status ? { status } : {}
    const orders = await Order.find(filter).sort({ createdAt: -1 })
    res.json(orders)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
}

// Admin: order ka status badlo
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body
    if (!['pending', 'confirmed', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' })
    }
    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }
    order.status = status
    await order.save()
    res.json(order)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
}