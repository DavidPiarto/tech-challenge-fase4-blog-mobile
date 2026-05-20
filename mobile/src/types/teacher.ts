export type Teacher = {
    _id?: string;
    id?: string;
    name: string;
    email: string;
    subject: string;
    role?: 'professor';
    createdAt?: string;
    updatedAt?: string;
};

export type PaginatedTeachersResponse = {
    data: Teacher[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};

export function getTeacherId(teacher: Teacher) {
    return teacher._id ?? teacher.id ?? '';
}