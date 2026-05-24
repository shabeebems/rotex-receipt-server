import { Router } from 'express'
import { createCustomer, getCustomers, updateCustomer } from '../controllers/customerController.js'

const router = Router()

router.get('/', getCustomers)
router.post('/', createCustomer)
router.put('/:customerId', updateCustomer)

export default router
