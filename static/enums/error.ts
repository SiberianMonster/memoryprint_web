export enum ErrorCode {
  Unauthorized = 401,
  Forbidden = 403,
  PageNotFound = 404,
  Conflict = 409,
  ValidationFailed = 422,
  ServerError = 500,
}

export enum ValidationErrorType {
  Required = 'required',
  Length = 'length',
  Email = 'email',
  Enum = 'enum',
}
