import { api } from '../api/http';
import type { PaginatedTeachersResponse, Teacher } from '../types/teacher';

type CreateTeacherDTO = {
    name: string;
    email: string;
    subject: string;
    password: string;
};

type UpdateTeacherDTO = {
    name: string;
    email: string;
    subject: string;
    password?: string;
};

export async function getTeachers(page = 1, limit = 10): Promise<PaginatedTeachersResponse> {
    const response = await api.get('/teachers', {
        params: {
            page,
            limit,
        },
    });

    return response.data;
}

export async function getTeacherById(id: string): Promise<Teacher> {
    const response = await api.get(`/teachers/${id}`);
    return response.data;
}

export async function createTeacher(data: CreateTeacherDTO): Promise<Teacher> {
    const response = await api.post('/teachers', data);
    return response.data;
}

export async function updateTeacher(id: string, data: UpdateTeacherDTO): Promise<Teacher> {
    const response = await api.put(`/teachers/${id}`, data);
    return response.data;
}

export async function deleteTeacher(id: string) {
    const response = await api.delete(`/teachers/${id}`);
    return response.data;
}