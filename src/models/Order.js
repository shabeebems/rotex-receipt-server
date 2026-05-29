import mongoose from 'mongoose'

const orderDetailSchema = new mongoose.Schema(
  {
    resumeName: { type: String, required: true, trim: true },
    templateCode: { type: String, required: true, trim: true },
    actualRate: { type: Number, required: true, min: 0 },
    offerRate: { type: Number, required: true, min: 0 },
  },
)

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customerId: {
      // Stores the human-readable Customer.customerId code (e.g. RTX12345678).
      // Legacy records may still contain a MongoDB ObjectId string.
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    status: { type: String, required: true, trim: true },
    service: { type: String, required: true, trim: true },
    paymentStatus: { type: String, required: true, trim: true },
    actualPrice: { type: Number, required: true, min: 0 },
    offerPrice: { type: Number, required: true, min: 0 },
    orderDetails: {
      type: [orderDetailSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'At least one order detail is required',
      },
    },
  },
  { timestamps: true }
)

export default mongoose.model('Order', orderSchema)
