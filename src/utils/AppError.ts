// Throw this anywhere (services, controllers, middleware).
// The central error handler turns it into a clean JSON response.
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}
