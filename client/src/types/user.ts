/** A user as the API returns it (`/auth/*`). */
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  emailVerified: boolean;
  coins: number;
  createdAt: string;
  updatedAt: string;
}

/** Body of register, login and refresh. */
export interface Session {
  user: User;
  accessToken: string;
}
