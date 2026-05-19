const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  let status = err.status || 500;
  let message = err.message || 'Internal Server Error';

  // Prisma specific errors
  if (err.code) {
    switch (err.code) {
      case 'P1000':
      case 'P1001':
      case 'P1002':
      case 'P1003':
      case 'P1008':
      case 'P1017':
        status = 503;
        message = 'Database service is temporarily unavailable. Please try again later.';
        break;
      case 'P2002':
        status = 409;
        message = 'A duplicate record already exists.';
        break;
      case 'P2025':
        status = 404;
        message = 'Record not found.';
        break;
      default:
        // Keep generic message for other Prisma codes if they shouldn't be exposed
        break;
    }
  }

  // Handle case where backend might be considered "offline" or unreachable
  if (err.name === 'PrismaClientInitializationError' || err.name === 'PrismaClientConnectTimeoutError') {
    status = 503;
    message = 'Backend service is having trouble connecting to the database. Please try again later.';
  }

  res.status(status).json({
    error: {
      message,
      status
    }
  });
};

module.exports = errorHandler;
