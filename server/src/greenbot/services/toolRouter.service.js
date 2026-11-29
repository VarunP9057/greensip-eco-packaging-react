import { executeProductSearch } from '../tools/productSearch.tool.js'
import { executeProductCompare } from '../tools/productCompare.tool.js'
import { executeOrderLookup } from '../tools/orderLookup.tool.js'
import { executeCartAction } from '../tools/cartAction.tool.js'
import { executeNavigation } from '../tools/navigation.tool.js'

/**
 * Tool Router Service
 * Executes specialized tools when flagged by the intent classifier.
 */
export async function routeToolExecution(intentResult, userMessage) {
  if (!intentResult.needsTool || !intentResult.toolName) {
    return null
  }

  switch (intentResult.toolName) {
    case 'productSearch':
      return await executeProductSearch(intentResult.filters)

    case 'productCompare':
      return await executeProductCompare(userMessage, intentResult.filters)

    case 'orderLookup':
      return await executeOrderLookup(intentResult.orderNumber)

    case 'cartAction':
      return await executeCartAction(intentResult.filters)

    case 'navigation':
      return executeNavigation(intentResult.targetPath)

    default:
      return null
  }
}

export default { routeToolExecution }
