import { executeCartAction } from '../tools/cartAction.tool.js'
import { executeOrderLookup } from '../tools/orderLookup.tool.js'

export async function handleAction(req, res, next) {
  try {
    const { actionType, payload } = req.body

    if (actionType === 'cart') {
      const result = await executeCartAction(payload)
      return res.json(result)
    }

    if (actionType === 'track_order') {
      const result = await executeOrderLookup(payload?.orderNumber)
      return res.json(result)
    }

    res.status(400).json({ error: `Unsupported action type: ${actionType}` })
  } catch (err) {
    next(err)
  }
}

export default { handleAction }
