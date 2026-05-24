import Customer from '../models/Customer.js'
import Order from '../models/Order.js'
import { formatOrder, generateOrderId } from '../utils/helpers.js'
import { normalizeOrderDetails, sumRates } from '../utils/orderDetails.js'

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
      status,
      service,
      paymentStatus,
      actualPrice,
      offerPrice,
      orderDetails,
    } = req.body

    if (!customerId || !status || !service || !paymentStatus) {
      return res.status(400).json({
        message: 'customerId, status, service, and paymentStatus are required',
      })
    }

    const customer = await Customer.findOne({ customerId: customerId.trim() })
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' })
    }

    const { normalized, error } = normalizeOrderDetails(orderDetails)
    if (error) {
      return res.status(400).json({ message: error })
    }

    const computedActual = sumRates(normalized, 'actualRate')
    const computedOffer = sumRates(normalized, 'offerRate')

    const order = await Order.create({
      orderId: orderId?.trim() || generateOrderId(),
      customerId: customerId.trim(),
      status: status.trim(),
      service: service.trim(),
      paymentStatus: paymentStatus.trim(),
      actualPrice: actualPrice != null ? Number(actualPrice) : computedActual,
      offerPrice: offerPrice != null ? Number(offerPrice) : computedOffer,
      orderDetails: normalized,
    })

    res.status(201).json(formatOrder(order.toObject()))
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Order ID already exists' })
    }
    next(error)
  }
}

export async function updateOrder(req, res, next) {
  try {
    const { orderId } = req.params
    const {
      customerId,
      status,
      service,
      paymentStatus,
      actualPrice,
      offerPrice,
      orderDetails,
    } = req.body

    if (!customerId || !status || !service || !paymentStatus) {
      return res.status(400).json({
        message: 'customerId, status, service, and paymentStatus are required',
      })
    }

    const customer = await Customer.findOne({ customerId: customerId.trim() })
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' })
    }

    const { normalized, error } = normalizeOrderDetails(orderDetails)
    if (error) {
      return res.status(400).json({ message: error })
    }

    const computedActual = sumRates(normalized, 'actualRate')
    const computedOffer = sumRates(normalized, 'offerRate')

    const order = await Order.findOneAndUpdate(
      { orderId },
      {
        customerId: customerId.trim(),
        status: status.trim(),
        service: service.trim(),
        paymentStatus: paymentStatus.trim(),
        actualPrice: actualPrice != null ? Number(actualPrice) : computedActual,
        offerPrice: offerPrice != null ? Number(offerPrice) : computedOffer,
        orderDetails: normalized,
      },
      { new: true, runValidators: true }
    ).lean()

    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    res.json(formatOrder(order))
  } catch (error) {
    next(error)
  }
}
