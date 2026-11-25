function notFoundHandler (req, res, next) {
    const message = "Url "+req.originalUrl+" not found"
    const error = new Error(message)
    error.status = 404
    
    next(error)
}

function finalErrorHandler (err, req, res, next) {
    const status = err.status || 500
    const message = status === 500 ? 'Internal Server Error (Check Server Logs)' : err.message
    
    console.log(err)
    
    res.status(status).json({
        error: true,
        status: status,
        message: message
    })
}

export { notFoundHandler, finalErrorHandler }