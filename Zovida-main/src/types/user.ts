export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  age?: number;
  gender?: string;
  blood_group?: string;
  weight?: number;
  height?: number;
  allergies?: string;
  medical_conditions?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  two_factor_enabled?: boolean;
}
