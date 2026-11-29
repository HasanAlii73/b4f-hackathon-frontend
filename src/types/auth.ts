import type { AuthUser, TokenPair, UserRole } from './domain'

export type { LoginPayload, RegisterPayload } from './domain'

export type Role = UserRole
export type User = AuthUser
export type AuthResponse = TokenPair
