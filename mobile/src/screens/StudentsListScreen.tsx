import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../navigation/AppRoutes';
import { deleteStudent, getStudents } from '../services/students.service';
import type { Student } from '../types/student';
import { getStudentId } from '../types/student';

type Props = NativeStackScreenProps<RootStackParamList, 'StudentsList'>;

export function StudentsListScreen({ navigation }: Props) {
    const [students, setStudents] = useState<Student[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    async function loadStudents(currentPage = page) {
        try {
            setLoading(true);
            setErrorMessage('');

            const response = await getStudents(currentPage, 10);

            setStudents(response.data);
            setPage(response.page);
            setTotalPages(response.totalPages || 1);
            setTotal(response.total);
        } catch {
            setErrorMessage('Não foi possível carregar os alunos.');
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(student: Student) {
        const studentId = getStudentId(student);

        if (!studentId) {
            setErrorMessage('Aluno inválido para exclusão.');
            return;
        }

        const confirmed =
            typeof window !== 'undefined'
                ? window.confirm('Deseja realmente excluir este aluno?')
                : true;

        if (!confirmed) return;

        try {
            await deleteStudent(studentId);
            await loadStudents(page);
        } catch {
            Alert.alert('Erro', 'Não foi possível excluir o aluno.');
        }
    }

    function handlePreviousPage() {
        if (page <= 1) return;
        loadStudents(page - 1);
    }

    function handleNextPage() {
        if (page >= totalPages) return;
        loadStudents(page + 1);
    }

    useFocusEffect(
        useCallback(() => {
            loadStudents(1);
        }, [])
    );

    return (
        <SafeAreaView style={styles.container}>
            <Pressable style={styles.backButton} onPress={() => navigation.navigate('AdminPosts')}>
                <Text style={styles.backButtonText}>Voltar</Text>
            </Pressable>

            <View style={styles.topBar}>
                <View>
                    <Text style={styles.title}>Alunos</Text>
                    <Text style={styles.subtitle}>Total cadastrado: {total}</Text>
                </View>
            </View>

            <Pressable
                style={styles.createButton}
                onPress={() => navigation.navigate('CreateStudent')}
            >
                <Text style={styles.createButtonText}>Novo aluno</Text>
            </Pressable>

            {loading && <ActivityIndicator size="large" />}

            {!loading && errorMessage && (
                <Text style={styles.errorText}>{errorMessage}</Text>
            )}

            {!loading && !errorMessage && (
                <>
                    <FlatList
                        data={students}
                        keyExtractor={(item) => getStudentId(item)}
                        contentContainerStyle={styles.listContent}
                        renderItem={({ item }) => {
                            const studentId = getStudentId(item);

                            return (
                                <View style={styles.card}>
                                    <Text style={styles.cardTitle}>{item.name}</Text>
                                    <Text style={styles.cardText}>E-mail: {item.email}</Text>
                                    <Text style={styles.cardText}>Matrícula: {item.registration}</Text>

                                    <View style={styles.actions}>
                                        <Pressable
                                            style={styles.editButton}
                                            onPress={() => navigation.navigate('EditStudent', { studentId })}
                                        >
                                            <Text style={styles.editButtonText}>Editar</Text>
                                        </Pressable>

                                        <Pressable
                                            style={styles.deleteButton}
                                            onPress={() => handleDelete(item)}
                                        >
                                            <Text style={styles.deleteButtonText}>Excluir</Text>
                                        </Pressable>
                                    </View>
                                </View>
                            );
                        }}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>Nenhum aluno cadastrado.</Text>
                        }
                    />

                    <View style={styles.pagination}>
                        <Pressable
                            style={[styles.pageButton, page <= 1 && styles.disabledButton]}
                            onPress={handlePreviousPage}
                            disabled={page <= 1}
                        >
                            <Text style={styles.pageButtonText}>Anterior</Text>
                        </Pressable>

                        <Text style={styles.pageText}>
                            Página {page} de {totalPages}
                        </Text>

                        <Pressable
                            style={[styles.pageButton, page >= totalPages && styles.disabledButton]}
                            onPress={handleNextPage}
                            disabled={page >= totalPages}
                        >
                            <Text style={styles.pageButtonText}>Próxima</Text>
                        </Pressable>
                    </View>
                </>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f8fafc',
    },
    backButton: {
        alignSelf: 'flex-start',
        marginBottom: 16,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
        backgroundColor: '#e5e7eb',
    },
    backButtonText: {
        color: '#111827',
        fontWeight: '700',
    },
    topBar: {
        marginBottom: 16,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#111827',
    },
    subtitle: {
        marginTop: 6,
        fontSize: 15,
        color: '#4b5563',
    },
    createButton: {
        height: 48,
        marginBottom: 18,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#16a34a',
    },
    createButtonText: {
        color: '#ffffff',
        fontWeight: '800',
    },
    listContent: {
        gap: 14,
        paddingBottom: 24,
    },
    card: {
        padding: 16,
        borderRadius: 12,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#111827',
    },
    cardText: {
        marginTop: 6,
        fontSize: 14,
        color: '#4b5563',
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 14,
    },
    editButton: {
        flex: 1,
        height: 42,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#eff6ff',
        borderWidth: 1,
        borderColor: '#bfdbfe',
    },
    editButtonText: {
        color: '#1d4ed8',
        fontWeight: '800',
    },
    deleteButton: {
        flex: 1,
        height: 42,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fef2f2',
        borderWidth: 1,
        borderColor: '#fecaca',
    },
    deleteButtonText: {
        color: '#dc2626',
        fontWeight: '800',
    },
    pagination: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        paddingTop: 8,
    },
    pageButton: {
        flex: 1,
        height: 42,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#111827',
    },
    disabledButton: {
        opacity: 0.4,
    },
    pageButtonText: {
        color: '#ffffff',
        fontWeight: '800',
    },
    pageText: {
        color: '#374151',
        fontWeight: '700',
    },
    errorText: {
        color: '#dc2626',
        fontWeight: '600',
    },
    emptyText: {
        color: '#6b7280',
    },
});