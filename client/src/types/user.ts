/**
 * Local (localStorage) user from the v1 app.
 * Will be replaced by the API user once server auth lands.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  /** Legacy fallback read by the Navbar; never set by the current register form. */
  username?: string;
}

/** A user as the API returns it (`/auth/*`). */
export interface ApiUser {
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
  user: ApiUser;
  accessToken: string;
}
