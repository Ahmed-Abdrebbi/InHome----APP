class AppError extends Error {
  constructor(message, status = 500, fields = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.fields = fields;
  }
}

module.exports = AppError;
