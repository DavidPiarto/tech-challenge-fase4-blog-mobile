export type UserRole = 'professor' | 'student';

export type User = {
    _id?: string;
    id?: string;
    name: string;
    email: string;
    role: UserRole;
    subject?: string;
};

export type AuthData = {
    token: string | null;
    user: User | null;
};

export type LoginResponse = {
    token: string;
    user: User;
};