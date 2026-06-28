const errorHandler = (err, req, res, next) => {
    console.error(err.stack);
    
    // Handle Multer size limits
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Image exceeds maximum size.' });
    }

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Server Error';
    res.status(statusCode).json({ error: message });
};

module.exports = errorHandler;
