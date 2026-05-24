import mongoose from 'mongoose'

const customerSchema = new mongoose.Schema(
  {
    customerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    joined: { type: String, required: true, trim: true },
  },
  { timestamps: true }
)

export default mongoose.model('Customer', customerSchema)
