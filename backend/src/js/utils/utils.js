export class CustomError extends Error {
  constructor(type, message, cause = null) {
    super(message);
    this.name = 'CustomError';
    this.type = type;
    this.cause = cause;
  }
}

export class CustomErrorType {
  constructor(name) {
    this.name = name;
  }

  static DatabaseError = new CustomErrorType('DatabaseError');
  static ValidationError = new CustomErrorType('ValidationError');
  static NotFoundError = new CustomErrorType('NotFoundError');
  static ConflictError = new CustomErrorType('ConflictError');
  static UnauthorizedError = new CustomErrorType('UnauthorizedError');
}

export function handleRouterError(res, err, fallbackMessage) {
  if (err instanceof CustomError) {
    switch (err.type) {
      case CustomErrorType.ValidationError:
        return res.status(400).json({ erro: err.message });
      case CustomErrorType.UnauthorizedError:
        return res.status(401).json({ erro: err.message });
      case CustomErrorType.NotFoundError:
        return res.status(404).json({ erro: err.message });
      case CustomErrorType.ConflictError:
        return res.status(409).json({ erro: err.message });
      default:
        console.error(err);
        return res.status(500).json({ erro: fallbackMessage });
    }
  }

  console.error(err);
  return res.status(500).json({ erro: fallbackMessage });
}
