import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../navigation/AppRoutes';
import { getTeacherById, updateTeacher } from '../services/teachers.service';

type Props = NativeStackScreenProps<RootStackParamList, 'EditTeacher'>;

export function EditTeacherScreen({ route, navigation }: Props) {
    const { teacherId } = route.params;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    async function loadTeacher() {
        try {
            setLoading(true);
            setErrorMessage('');

            const teacher = await getTeacherById(teacherId);

            setName(teacher.name);
            setEmail(teacher.email);
            setSubject(teacher.subject);
        } catch {
            setErrorMessage('Não foi possível carregar o professor.');
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit() {
        if (!name.trim() || !email.trim() || !subject.trim()) {
            setErrorMessage('Preencha nome, e-mail e disciplina.');
            return;
        }

        try {
            setSaving(true);
            setErrorMessage('');

            await updateTeacher(teacherId, {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                subject: subject.trim(),
                ...(password.trim() ? { password } : {}),
            });

            navigation.navigate('TeachersList');
        } catch {
            setErrorMessage('Não foi possível atualizar o professor.');
        } finally {
            setSaving(false);
        }
    }

    useEffect(() => {
        loadTeacher();
    }, [teacherId]);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>Voltar</Text>
                </Pressable>

                <Text style={styles.title}>Editar professor</Text>

                {loading && <ActivityIndicator size="large" />}

                {!loading && (
                    <>
                        <Text style={styles.label}>Nome</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Digite o nome"
                            value={name}
                            onChangeText={setName}
                        />

                        <Text style={styles.label}>E-mail</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Digite o e-mail"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            value={email}
                            onChangeText={setEmail}
                        />

                        <Text style={styles.label}>Disciplina</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Digite a disciplina"
                            value={subject}
                            onChangeText={setSubject}
                        />

                        <Text style={styles.label}>Nova senha opcional</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Preencha apenas se quiser alterar"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />

                        {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

                        <Pressable style={styles.button} onPress={handleSubmit} disabled={saving}>
                            {saving ? (
                                <ActivityIndicator />
                            ) : (
                                <Text style={styles.buttonText}>Salvar alterações</Text>
                            )}
                        </Pressable>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    content: {
        padding: 20,
        paddingBottom: 32,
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
    title: {
        marginBottom: 20,
        fontSize: 26,
        fontWeight: '800',
        color: '#111827',
    },
    label: {
        marginBottom: 6,
        fontWeight: '700',
        color: '#374151',
    },
    input: {
        minHeight: 46,
        marginBottom: 14,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 10,
        backgroundColor: '#ffffff',
    },
    button: {
        height: 48,
        marginTop: 8,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2563eb',
    },
    buttonText: {
        color: '#ffffff',
        fontWeight: '800',
    },
    errorText: {
        marginBottom: 10,
        color: '#dc2626',
        fontWeight: '600',
    },
});