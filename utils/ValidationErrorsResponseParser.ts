import { ValidationErrorType } from "~/static/enums/error"

export default class {
  inputErrors: string[] = []
  outputErrors: string[] = []
  skipOnError = false

  constructor(value: string[]) {
    this.inputErrors = value ?? []
  }

  required(errorMessage: string, skipNextOnError = true): this {
    if (this.inputErrors.includes(ValidationErrorType.Required)) {
      this.skipOnError = skipNextOnError
      this.outputErrors.push(errorMessage)
    }
    return this
  }

  isEmail(errorMessage: string): this {
    if (this.skip()) {
      return this
    }
    if (this.inputErrors.includes(ValidationErrorType.Email)) {
      this.outputErrors.push(errorMessage)
    }
    return this
  }

  isEnum(errorMessage: string): this {
    if (this.skip()) {
      return this
    }
    if (this.inputErrors.includes(ValidationErrorType.Enum)) {
      this.outputErrors.push(errorMessage)
    }
    return this
  }

  lengths(errorMessage: string): this {
    if (this.skip()) {
      return this
    }
    if (this.inputErrors.includes(ValidationErrorType.Length)) {
      this.outputErrors.push(errorMessage)
    }

    return this
  }
  skip(): boolean {
    return this.skipOnError && this.hasError()
  }

  hasError(): boolean {
    return this.outputErrors.length !== 0
  }

  allErrorsToString(): string {
    return this.outputErrors.join('\n')
  }
}
