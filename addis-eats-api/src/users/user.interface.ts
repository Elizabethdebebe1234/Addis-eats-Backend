
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  roles: string[];
  restaurantId?: number;
  refreshTokenHash: string | null;
}
