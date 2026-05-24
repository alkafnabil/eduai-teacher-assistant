export type AppRole = "ADMIN" | "TEACHER";

export type SessionUser = {
  userId: string;
  teacherId?: string;
  name: string;
  email: string;
  role: AppRole;
};

export type LoginState = {
  error?: string;
};
