import { api } from '../api/http';
import type { LoginResponse } from '../types/auth';

type LoginDTO = {
    email: string;
    password: string;
};

export async function login(data: LoginDTO): Promise<LoginResponse> {
    const response = await api.post('/auth/login', data);
    return response.data;
}