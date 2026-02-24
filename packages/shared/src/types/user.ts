export type UserType = 'individual' | 'corporation';

export interface UserResponse {
  id: string;
  email?: string;
  phone: string;
  name: string;
  type: UserType;
  createdAt: string;
}
