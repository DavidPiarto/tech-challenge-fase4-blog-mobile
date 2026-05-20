import { useState } from 'react';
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
import { createPost } from '../services/posts.service';

type Props = NativeStackScreenProps<RootStackParamList, 'CreatePost'>;

export function CreatePostScreen({ navigation }: Props) {
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    async function handleSubmit() {
        if (!title.trim() || !author.trim() || !content.trim()) {
            setErrorMessage('Preencha título, autor e conteúdo.');
            return;
        }

        try {
            setLoading(true);
            setErrorMessage('');

            await createPost({
                title: title.trim(),
                author: author.trim(),
                content: content.trim(),
            });

            navigation.navigate('AdminPosts');
        } catch {
            setErrorMessage('Não foi possível criar o post.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>Voltar</Text>
                </Pressable>

                <Text style={styles.title}>Criar post</Text>

                <Text style={styles.label}>Título</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Digite o título"
                    value={title}
                    onChangeText={setTitle}
                />

                <Text style={styles.label}>Autor</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Digite o autor"
                    value={author}
                    onChangeText={setAuthor}
                />

                <Text style={styles.label}>Conteúdo</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Digite o conteúdo"
                    value={content}
                    onChangeText={setContent}
                    multiline
                    textAlignVertical="top"
                />

                {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

                <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
                    {loading ? (
                        <ActivityIndicator />
                    ) : (
                        <Text style={styles.buttonText}>Salvar post</Text>
                    )}
                </Pressable>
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
    textArea: {
        minHeight: 180,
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