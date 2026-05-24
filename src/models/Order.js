import mongoose from 'mongoose'

const orderDetailSchema = new mongoose.Schema(
  {
    resumeName: { type: String, required: true, trim: true },
    templateCode: { type: String, required: true, trim: true },
    actualRate: { type: Number, required: true, min: 0 },
    offerRate: { type: Number, required: true, min: 0 },
  },
  { _id: false }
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
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    orderDate: { type: String, required: true, trim: true },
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
