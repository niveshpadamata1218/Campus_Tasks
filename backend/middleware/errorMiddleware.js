export function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  const statusCode =
    error.statusCode ||
    (error.type === 'entity.parse.failed' ? 400 : 0) ||
    (error.type === 'entity.too.large' ? 413 : 0) ||
    (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500)

  const message =
    error.type === 'entity.parse.failed'
      ? 'Request body contains invalid JSON.'
      : error.type === 'entity.too.large'
        ? 'Request body is too large.'
      : statusCode === 500
        ? 'An unexpected server error occurred.'
        : error.message

  if (statusCode === 500) console.error(error)

  res.status(statusCode).json({
    success: false,
    error: { message },
  })
}
