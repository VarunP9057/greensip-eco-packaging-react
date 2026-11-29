const requestCounts = new Map()

export function rateLimiter(limit = 60, windowMs = 60000) {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || '127.0.0.1'
    const now = Date.now()
    const record = requestCounts.get(ip) || { count: 0, resetTime: now + windowMs }

    if (now > record.resetTime) {
      record.count = 1
      record.resetTime = now + windowMs
    } else {
      record.count++
    }

    requestCounts.set(ip, record)

    if (record.count > limit) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment before asking GreenBot again.',
      })
    }
    next()
  }
}

export default rateLimiter
