import { Router } from 'express'
import customerRoutes from './customerRoutes.js'
import orderRoutes from './orderRoutes.js'

const router = Router()

router.use('/customers', customerRoutes)
router.use('/orders', orderRoutes)

export default router
