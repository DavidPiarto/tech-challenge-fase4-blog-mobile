import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../navigation/AppRoutes';
import { useAuth } from '../contexts/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
    const { signIn } = useAuth();

    const [email, setEmail] = useState('professor@fiap.com');
    const [password, setPassword] = useState('123456');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    async function handleLogin() {
        try {
            setLoading(true);
            setErrorMessage('');

            await signIn(email, password);

            navigation.navigate('AdminPosts');
        } catch {
            setErrorMessage('E-mail ou senha inválidos.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.keyboardContainer}
            >
                <View style={styles.card}>
                    <Text style={styles.title}>Login</Text>
                    <Text style={styles.subtitle}>
                        Use o acesso do professor para gerenciar postagens, professores e alunos.
                    </Text>

                    <Text style={styles.label}>E-mail</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Digite seu e-mail"
                        autoCapitalize="none"
                        keyboardType="email-address"
                        value={email}
                        onChangeText={setEmail}
                    />

                    <Text style={styles.label}>Senha</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Digite sua senha"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />

                    {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

                    <Pressable
                        style={styles.button}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator />
                        ) : (
                            <Text style={styles.buttonText}>Entrar</Text>
                        )}
                    </Pressable>

                    <Pressable
                        style={styles.secondaryButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.secondaryButtonText}>Voltar para posts</Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f8fafc',
    },
    keyboardContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    card: {
        padding: 20,
        borderRadius: 14,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#111827',
    },
    subtitle: {
        marginTop: 8,
        marginBottom: 20,
        fontSize: 15,
        color: '#4b5563',
        lineHeight: 21,
    },
    label: {
        marginBottom: 6,
        fontWeight: '700',
        color: '#374151',
    },
    input: {
        height: 46,
        marginBottom: 14,
        paddingHorizontal: 12,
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
    secondaryButton: {
        marginTop: 14,
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#2563eb',
        fontWeight: '700',
    },
    errorText: {
        marginBottom: 10,
        color: '#dc2626',
        fontWeight: '600',
    },
});