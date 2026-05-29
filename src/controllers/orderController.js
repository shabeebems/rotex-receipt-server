import mongoose from 'mongoose'
import Customer from '../models/Customer.js'
import Order from '../models/Order.js'
import { formatOrder, generateOrderId } from '../utils/helpers.js'
import { normalizeOrderDetails, sumRates } from '../utils/orderDetails.js'

function isObjectIdString(value) {
  return mongoose.Types.ObjectId.isValid(value) && String(value).length === 24
}

async function buildLegacyCustomerIdMap(orders) {
  const legacyIds = [
    ...new Set(
      orders
        .map((order) => String(order.customerId ?? ''))
        .filter(isObjectIdString)
    ),
  ]

  if (legacyIds.length === 0) return {}

  const customers = await Customer.find({ _id: { $in: legacyIds } }).lean()
  return Object.fromEntries(customers.map((c) => [String(c._id), c.customerId]))
}

export async function getOrders(req, res, next) {
  try {
    // Use raw collection query to avoid casting issues with legacy ObjectId values.
    const orders = await Order.collection
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    const legacyCustomerIdMap = await buildLegacyCustomerIdMap(orders)
    res.json(orders.map((order) => formatOrder(order, legacyCustomerIdMap)))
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

    const trimmedCustomerId = customerId.trim()
    const customer = isObjectIdString(trimmedCustomerId)
      ? await Customer.findById(trimmedCustomerId)
      : await Customer.findOne({ customerId: trimmedCustomerId })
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
      customerId: customer.customerId,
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

    const trimmedCustomerId = customerId.trim()
    const customer = isObjectIdString(trimmedCustomerId)
      ? await Customer.findById(trimmedCustomerId)
      : await Customer.findOne({ customerId: trimmedCustomerId })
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
        customerId: customer.customerId,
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
