// TODO: rename the placeholder roles once the idea is chosen
export type Role = 'admin' | 'user'

export type User = {
  id: string
  name: string
  email: string
  role: Role
}

export type AuthResponse = {
  accessToken: string
  user: User
}

export type LoginPayload = {
  email: string
  password: string
}

export type RegisterPayload = {
  name: string
  email: string
  password: string
}
