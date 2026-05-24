export function formatCustomer(customer, ordersCount = 0) {
  return {
    id: customer.customerId,
    customerId: customer.customerId,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    city: customer.city,
    createdAt: resolveCreatedAt(customer),
    ordersCount,
  }
}

function resolveCreatedAt(doc) {
  if (doc.createdAt) return doc.createdAt
  if (doc._id?.getTimestamp) return doc._id.getTimestamp()
  return null
}

export function formatOrder(order) {
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    createdAt: resolveCreatedAt(order),
    status: order.status,
    service: order.service,
    paymentStatus: order.paymentStatus,
    actualPrice: order.actualPrice,
    offerPrice: order.offerPrice,
    orderDetails: order.orderDetails,
  }
}

export function generateCustomerId() {
  return `RTX${Date.now().toString().slice(-8)}`
}

export function generateOrderId() {
  const now = new Date()

  const yy = now.getFullYear().toString().slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')

  const time = now.getTime().toString().slice(-6)
  return `ORX-${yy}${mm}${dd}-${time}`
}
