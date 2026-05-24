export function formatCustomer(customer, ordersCount = 0) {
  return {
    id: customer.customerId,
    customerId: customer.customerId,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    city: customer.city,
    joined: customer.joined,
    ordersCount,
  }
}

export function formatOrder(order) {
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    orderDate: order.orderDate,
    status: order.status,
    service: order.service,
    paymentStatus: order.paymentStatus,
    actualPrice: order.actualPrice,
    offerPrice: order.offerPrice,
    orderDetails: order.orderDetails,
  }
}

export function generateCustomerId() {
  return `cust-${Date.now()}`
}

export function generateOrderId() {
  const year = new Date().getFullYear()
  const suffix = Math.floor(Math.random() * 9000 + 1000)
  return `ORD-${year}-${suffix}`
}
