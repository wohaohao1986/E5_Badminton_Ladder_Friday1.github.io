function sendError(res, status, code, message) {
  return res.status(status).json({
    success: false,
    error: code,
    message
  });
}

function sendInternalError(res, error, fallbackMessage = '服务器内部错误') {
  const message = (error && error.message) ? error.message : fallbackMessage;
  return sendError(res, 500, 'INTERNAL_ERROR', message);
}

module.exports = {
  sendError,
  sendInternalError
};

