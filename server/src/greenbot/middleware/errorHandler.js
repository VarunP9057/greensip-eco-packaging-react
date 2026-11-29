export function errorHandler(err, req, res, next) {
  console.error('[GreenBot Error Middleware]:', err.stack || err.message || err)
  res.status(500).json({
    error: 'GreenBot encountered an unexpected error.',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  })
}

export default errorHandler
