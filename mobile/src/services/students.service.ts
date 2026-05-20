import { api } from '../api/http';
import type { PaginatedStudentsResponse, Student } from '../types/student';

type CreateStudentDTO = {
    name: string;
    email: string;
    registration: string;
};

type UpdateStudentDTO = {
    name: string;
    email: string;
    registration: string;
};

export async function getStudents(page = 1, limit = 10): Promise<PaginatedStudentsResponse> {
    const response = await api.get('/students', {
        params: {
            page,
            limit,
        },
    });

    return response.data;
}

export async function getStudentById(id: string): Promise<Student> {
    const response = await api.get(`/students/${id}`);
    return response.data;
}

export async function createStudent(data: CreateStudentDTO): Promise<Student> {
    const response = await api.post('/students', data);
    return response.data;
}

export async function updateStudent(id: string, data: UpdateStudentDTO): Promise<Student> {
    const response = await api.put(`/students/${id}`, data);
    return response.data;
}

export async function deleteStudent(id: string) {
    const response = await api.delete(`/students/${id}`);
    return response.data;
}