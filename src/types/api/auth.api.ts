export interface UserResponse {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: 'admin' | 'staff' | 'student';
  avatarUrl?: string;
  phoneNumber?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserResponse;
}

export interface DecodedToken {
  sub: string;
  role: string;
  exp: number;
  [key: string]: unknown;
}
