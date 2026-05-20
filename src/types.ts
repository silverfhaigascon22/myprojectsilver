export type Department = 'IT' | 'HR' | 'Finance' | 'Marketing' | 'Sales' | 'Admin' | 'Other';

export type Rating = 'High' | 'Medium' | 'Low';

export type Recommendation = 'PURSUE' | 'PILOT' | 'REFINE' | 'PARK';

export interface Scorecard {
  reach: Rating;
  impact: Rating;
  feasibility: Rating;
}

export interface UseCase {
  id: string;
  userId: string;
  department: Department;
  title: string;
  description: string;
  targetTools?: string;
  status: 'Unevaluated' | 'Evaluated';
  scores?: Scorecard;
  recommendation?: Recommendation;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  role?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
