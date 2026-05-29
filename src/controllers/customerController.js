import mongoose from 'mongoose'
import Customer from '../models/Customer.js'
import Order from '../models/Order.js'
import { formatCustomer, generateCustomerId } from '../utils/helpers.js'

export async function getCustomers(req, res, next) {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 }).lean()
    const orderCounts = await Order.aggregate([
      { $group: { _id: '$customerId', count: { $sum: 1 } } },
    ])
    const countMap = Object.fromEntries(
      orderCounts.map((row) => [String(row._id), row.count])
    )

    res.json(
      customers.map((customer) => {
        // Backward-compatible: older orders may still store the old `customerId` code
        const ordersCount =
          countMap[String(customer._id)] ?? countMap[customer.customerId] ?? 0
        return formatCustomer(customer, ordersCount)
      })
    )
  } catch (error) {
    next(error)
  }
}

export async function createCustomer(req, res, next) {
  try {
    const { name, email, phone, city, customerId } = req.body

    if (!name || !email || !phone || !city) {
      return res.status(400).json({ message: 'name, email, phone, and city are required' })
    }

    const customer = await Customer.create({
      customerId: customerId?.trim() || generateCustomerId(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      city: city.trim(),
    })

    res.status(201).json(formatCustomer(customer.toObject(), 0))
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Customer ID already exists' })
    }
    next(error)
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const { customerId } = req.params
    const { name, email, phone, city } = req.body

    if (!name || !email || !phone || !city) {
      return res.status(400).json({ message: 'name, email, phone, and city are required' })
    }

    const target =
      mongoose.Types.ObjectId.isValid(customerId)
        ? await Customer.findById(customerId).lean()
        : await Customer.findOne({ customerId }).lean()

    if (!target) return res.status(404).json({ message: 'Customer not found' })

    const updated = await Customer.findByIdAndUpdate(
      target._id,
      {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        city: city.trim(),
      },
      { new: true, runValidators: true }
    ).lean()

    const ordersCountByDbId = await Order.countDocuments({ customerId: target._id })
    const ordersCountByCode = await Order.countDocuments({ customerId: target.customerId })
    const ordersCount = ordersCountByDbId + ordersCountByCode
    res.json(formatCustomer(updated, ordersCount))
  } catch (error) {
    next(error)
  }
}
