import { User } from './user.interface';

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface RegisterRequest {
  nome: string;
  email: string;
  senha: string;
  role: 'admin' | 'user';
}

export interface AuthResponse {
  token: string; // JWT
  user?: User; // opcional, se a API retornar
}
