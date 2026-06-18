export type UserRole = "EMPLOYEE" | "ADMIN";

export type UserGrade =
  | "A3"
  | "A4"
  | "A5"
  | "B1"
  | "B2"
  | "C1"
  | "C2"
  | "D1"
  | "D2"
  | "E1"
  | "E2"
  | "F1"
  | "F2";

export type UserResponse = {
  employeeCode: string;
  fullName: string;
  email: string;
  role: UserRole;
  grade: UserGrade | null;
  projectCode: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateUserRequest = {
  employeeCode: string;
  fullName: string;
  email: string;
  role: UserRole;
  grade: UserGrade | null;
  projectCode: string | null;
};

export type ReplaceUserRequest = {
  fullName: string;
  email: string;
  role: UserRole;
  grade: UserGrade | null;
  projectCode: string | null;
};
