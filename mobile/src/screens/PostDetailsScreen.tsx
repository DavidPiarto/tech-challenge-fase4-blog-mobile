import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getPostById } from '../services/posts.service';
import type { Post } from '../types/post';
import type { RootStackParamList } from '../navigation/AppRoutes';

type Props = NativeStackScreenProps<RootStackParamList, 'PostDetails'>;

export function PostDetailsScreen({ route, navigation }: Props) {
    const { postId } = route.params;

    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    async function loadPost() {
        try {
            setLoading(true);
            setErrorMessage('');

            const data = await getPostById(postId);
            setPost(data);
        } catch {
            setErrorMessage('Não foi possível carregar o post.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPost();
    }, [postId]);

    return (
        <SafeAreaView style={styles.container}>
            <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
                <Text style={styles.backButtonText}>Voltar</Text>
            </Pressable>

            {loading && <ActivityIndicator size="large" />}

            {!loading && errorMessage && (
                <Text style={styles.errorText}>{errorMessage}</Text>
            )}

            {!loading && post && (
                <ScrollView contentContainerStyle={styles.content}>
                    <Text style={styles.title}>{post.title}</Text>
                    <Text style={styles.author}>Autor: {post.author}</Text>

                    {post.createdAt && (
                        <Text style={styles.date}>
                            Publicado em: {new Date(post.createdAt).toLocaleDateString('pt-BR')}
                        </Text>
                    )}

                    <Text style={styles.postContent}>{post.content}</Text>
                </ScrollView>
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
    content: {
        paddingBottom: 32,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#111827',
    },
    author: {
        marginTop: 8,
        fontSize: 16,
        color: '#2563eb',
    },
    date: {
        marginTop: 6,
        fontSize: 14,
        color: '#6b7280',
    },
    postContent: {
        marginTop: 22,
        fontSize: 16,
        lineHeight: 24,
        color: '#374151',
    },
    errorText: {
        color: '#dc2626',
        fontWeight: '600',
    },
});