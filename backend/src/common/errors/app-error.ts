class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);

    this.statusCode = statusCode;
    this.isOperational = true;

    // Khôi phục prototype chain để instanceof hoạt động đúng với Error subclass.
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export = AppError;
