const multer = require('multer');
const fs = require('fs');

const cleanupUploadedFile = (req) => {
  if (req && req.file && req.file.path) {
    fs.unlink(req.file.path, () => {});
  }
};

const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, _next) => {
  cleanupUploadedFile(req);

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Profile photo must be smaller than 5MB'
        : `File upload error: ${err.message}`;
    return res.status(400).json({
      success: false,
      message,
      errors: { profilePhoto: message },
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    const friendlyField =
      field === 'email'
        ? 'Email address'
        : field === 'registerNumber'
        ? 'Register number'
        : field === 'studentId'
        ? 'Student ID'
        : field;
    const message = `${friendlyField} already exists`;
    return res.status(409).json({
      success: false,
      message,
      errors: { [field]: message },
    });
  }

  if (err.name === 'ValidationError') {
    const errors = {};
    for (const [key, val] of Object.entries(err.errors || {})) {
      errors[key] = val.message;
    }
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid student identifier format',
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
};

module.exports = { notFound, errorHandler };
