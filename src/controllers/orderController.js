import Customer from '../models/Customer.js'
import Order from '../models/Order.js'
import { formatOrder, generateOrderId } from '../utils/helpers.js'

function sumRates(orderDetails, field) {
  return orderDetails.reduce((total, item) => total + Number(item[field] || 0), 0)
}

export async function getOrders(req, res, next) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean()
    res.json(orders.map(formatOrder))
  } catch (error) {
    next(error)
  }
}

export async function createOrder(req, res, next) {
  try {
    const {
      customerId,
      orderId,
      orderDate,
      status,
      service,
      paymentStatus,
      actualPrice,
      offerPrice,
      orderDetails,
    } = req.body

    if (!customerId || !orderDate || !status || !service || !paymentStatus) {
      return res.status(400).json({
        message: 'customerId, orderDate, status, service, and paymentStatus are required',
      })
    }

    if (!Array.isArray(orderDetails) || orderDetails.length === 0) {
      return res.status(400).json({ message: 'At least one order detail is required' })
    }

    const customer = await Customer.findOne({ customerId: customerId.trim() })
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' })
    }

    const normalizedDetails = orderDetails.map((item) => ({
      resumeName: item.resumeName?.trim(),
      templateCode: item.templateCode?.trim(),
      actualRate: Number(item.actualRate),
      offerRate: Number(item.offerRate),
    }))

    for (const item of normalizedDetails) {
      if (!item.resumeName || !item.templateCode || Number.isNaN(item.actualRate) || Number.isNaN(item.offerRate)) {
        return res.status(400).json({
          message: 'Each order detail needs resumeName, templateCode, actualRate, and offerRate',
        })
      }
    }

    const computedActual = sumRates(normalizedDetails, 'actualRate')
    const computedOffer = sumRates(normalizedDetails, 'offerRate')

    const order = await Order.create({
      orderId: orderId?.trim() || generateOrderId(),
      customerId: customerId.trim(),
      orderDate: orderDate.trim(),
      status: status.trim(),
      service: service.trim(),
      paymentStatus: paymentStatus.trim(),
      actualPrice: actualPrice != null ? Number(actualPrice) : computedActual,
      offerPrice: offerPrice != null ? Number(offerPrice) : computedOffer,
      orderDetails: normalizedDetails,
    })

    res.status(201).json(formatOrder(order.toObject()))
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Order ID already exists' })
    }
    next(error)
  }
}
