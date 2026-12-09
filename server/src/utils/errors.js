export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function validationError(errors) {
  return new AppError(400, errors[0], errors);
}
