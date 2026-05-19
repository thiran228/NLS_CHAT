export interface AuthResponse {
  token: string;
  user: User;
}

export interface User {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  role: "user" | "provider" | "admin" | "firm_admin";
}

export interface SignupInput {
  phone: string;
  firstName: string;
  lastName: string;
  password: string;
  email: string;
}
