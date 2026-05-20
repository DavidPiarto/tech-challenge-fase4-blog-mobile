export type Student = {
    _id?: string;
    id?: string;
    name: string;
    email: string;
    registration: string;
    role?: 'student';
    createdAt?: string;
    updatedAt?: string;
};

export type PaginatedStudentsResponse = {
    data: Student[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};

export function getStudentId(student: Student) {
    return student._id ?? student.id ?? '';
}