import { Router } from 'express'
import { createOrder, getOrders, updateOrder } from '../controllers/orderController.js'

const router = Router()

router.get('/', getOrders)
router.post('/', createOrder)
router.put('/:orderId', updateOrder)

export default router
