import { validateChatInput } from '../validators/chat.validator.js'

export function validateMessageMiddleware(req, res, next) {
  const validation = validateChatInput(req.body)
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error })
  }
  req.validatedChat = validation
  next()
}

export default validateMessageMiddleware
