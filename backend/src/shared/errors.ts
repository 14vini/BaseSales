export class ValidationError extends Error {
  override readonly name = 'ValidationError';

  constructor(message: string) {
    super(message);
  }
}

export class CheckoutError extends Error {
  override readonly name = 'CheckoutError';

  constructor(message: string) {
    super(message);
  }
}

export class NotFoundError extends Error {
  override readonly name = 'NotFoundError';

  constructor(message = 'Resource not found.') {
    super(message);
  }
}

/** Function to convert an error into a safe UI message. */
export function toErrorMessage(error: unknown): string {
  if (error instanceof ValidationError || error instanceof CheckoutError) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}
