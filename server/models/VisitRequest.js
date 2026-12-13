import mongoose from 'mongoose'

const visitRequestSchema = new mongoose.Schema({
  reference: {
    type: String,
    unique: true
  },

  // Step 1
  farm: { type: String, required: true },       // 'punjab' | 'ontario' | 'navi'
  mode: { type: String },                        // sirf farm === 'navi' ho to
  purpose: { type: String, required: true },

  // Step 2
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  city: { type: String, required: true },
  organisation: { type: String },
  size: { type: String, required: true },
  preferredDate: { type: String, required: true },
  alternativeDate: { type: String },
  slot: { type: String, required: true },
  about: { type: String, required: true },
  otherFarmVisit: { type: String, required: true },  // 'Yes' | 'No'
  hear: { type: String },

  // Step 3
  agreeRules: { type: Boolean, required: true },
  agreeData: { type: Boolean, required: true },

  // Admin
  status: {
    type: String,
    enum: ['pending', 'approved', 'info', 'declined'],
    default: 'pending'
  }
}, { timestamps: true })

// Reference number ka counter. Document delete hone se ye kabhi peeche nahi jaata,
// isliye FV-26-0002 jaisa number dobara nahi banta.
const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 }
})
const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema)

// Save hone se pehle reference number bana do, jaise FV-26-0142
visitRequestSchema.pre('save', async function () {
  if (this.reference) return

  const year = new Date().getFullYear().toString().slice(-2)
  const key = `visit-${year}`

  // Counter pehli baar bana ho to database me abhi ka sabse bada number dhoondh kar wahin se shuru karo
  const existing = await Counter.findById(key)
  if (!existing) {
    const last = await mongoose.model('VisitRequest')
      .findOne({ reference: new RegExp(`^FV-${year}-`) })
      .sort({ reference: -1 })
    const start = last ? parseInt(last.reference.split('-')[2], 10) : 0
    try {
      await Counter.updateOne({ _id: key }, { $setOnInsert: { seq: start } }, { upsert: true })
    } catch (err) {
      if (err.code !== 11000) throw err   // do request ek saath aayein to ek ko ye error aa sakta hai, ignore
    }
  }

  const counter = await Counter.findOneAndUpdate({ _id: key }, { $inc: { seq: 1 } }, { new: true })
  this.reference = `FV-${year}-${String(counter.seq).padStart(4, '0')}`
})

export default mongoose.model('VisitRequest', visitRequestSchema)