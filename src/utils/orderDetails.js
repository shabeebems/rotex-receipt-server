export function normalizeOrderDetails(orderDetails) {
  if (!Array.isArray(orderDetails) || orderDetails.length === 0) {
    return { error: 'At least one order detail is required' }
  }

  const normalized = orderDetails.map((item) => ({
    resumeName: item.resumeName?.trim(),
    templateCode: item.templateCode?.trim(),
    actualRate: Number(item.actualRate),
    offerRate: Number(item.offerRate),
  }))

  for (const item of normalized) {
    if (!item.resumeName || !item.templateCode || Number.isNaN(item.actualRate) || Number.isNaN(item.offerRate)) {
      return {
        error: 'Each order detail needs resumeName, templateCode, actualRate, and offerRate',
      }
    }
  }

  return { normalized }
}

export function sumRates(orderDetails, field) {
  return orderDetails.reduce((total, item) => total + Number(item[field] || 0), 0)
}
