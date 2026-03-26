function errorHandler(err, req, res, _next) {
  // If a route handler already created a response, don't overwrite it.
  if (res.headersSent) return;

  // eslint-disable-next-line no-console
  console.error(err);

  res.status(500).json({
    message: "Internal server error",
  });
}

module.exports = { errorHandler };

