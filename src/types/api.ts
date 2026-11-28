// NestJS default error response
export type ApiErrorResponse = {
  statusCode: number
  message: string | string[]
  error: string
}
