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
import { useAuth } from '../contexts/AuthContext';
import { deletePost, getPosts } from '../services/posts.service';
import type { Post } from '../types/post';
import { getPostId } from '../types/post';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminPosts'>;

export function AdminPostsScreen({ navigation }: Props) {
    const { user, signOut } = useAuth();

    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    async function loadPosts() {
        try {
            setLoading(true);
            setErrorMessage('');

            const data = await getPosts();
            setPosts(data);
        } catch {
            setErrorMessage('Não foi possível carregar os posts.');
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(post: Post) {
        const postId = getPostId(post);

        if (!postId) {
            setErrorMessage('Post inválido para exclusão.');
            return;
        }

        const confirmed =
            typeof window !== 'undefined'
                ? window.confirm('Deseja realmente excluir esta postagem?')
                : true;

        if (!confirmed) return;

        try {
            await deletePost(postId);
            await loadPosts();
        } catch {
            Alert.alert('Erro', 'Não foi possível excluir o post.');
        }
    }

    async function handleSignOut() {
        await signOut();
        navigation.navigate('PostsList');
    }

    useFocusEffect(
        useCallback(() => {
            loadPosts();
        }, [])
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.topBar}>
                <View>
                    <Text style={styles.title}>Administração</Text>
                    <Text style={styles.subtitle}>
                        Usuário logado: {user?.name ?? 'Não informado'}
                    </Text>
                </View>

                <Pressable style={styles.logoutButton} onPress={handleSignOut}>
                    <Text style={styles.logoutButtonText}>Sair</Text>
                </Pressable>
            </View>

            <Pressable
                style={styles.createButton}
                onPress={() => navigation.navigate('CreatePost')}
            >
                <Text style={styles.createButtonText}>Novo post</Text>
            </Pressable>

            <Pressable
                style={styles.publicButton}
                onPress={() => navigation.navigate('PostsList')}
            >
                <Text style={styles.publicButtonText}>Ver área pública</Text>
            </Pressable>

            <Pressable
                style={styles.managementButton}
                onPress={() => navigation.navigate('TeachersList')}
            >
                <Text style={styles.managementButtonText}>Gerenciar professores</Text>
            </Pressable>

            <Pressable
                style={styles.managementButton}
                onPress={() => navigation.navigate('StudentsList')}
            >
                <Text style={styles.managementButtonText}>Gerenciar alunos</Text>
            </Pressable>

            {loading && <ActivityIndicator size="large" />}

            {!loading && errorMessage && (
                <Text style={styles.errorText}>{errorMessage}</Text>
            )}

            {!loading && !errorMessage && (
                <FlatList
                    data={posts}
                    keyExtractor={(item) => getPostId(item)}
                    contentContainerStyle={styles.listContent}
                    renderItem={({ item }) => {
                        const postId = getPostId(item);

                        return (
                            <View style={styles.card}>
                                <Text style={styles.cardTitle}>{item.title}</Text>
                                <Text style={styles.cardAuthor}>Autor: {item.author}</Text>

                                <View style={styles.actions}>
                                    <Pressable
                                        style={styles.editButton}
                                        onPress={() => navigation.navigate('EditPost', { postId })}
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
                        <Text style={styles.emptyText}>Nenhum post cadastrado.</Text>
                    }
                />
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
    topBar: {
        gap: 12,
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
        marginBottom: 10,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#16a34a',
    },
    createButtonText: {
        color: '#ffffff',
        fontWeight: '800',
    },
    publicButton: {
        height: 44,
        marginBottom: 18,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#111827',
    },
    publicButtonText: {
        color: '#ffffff',
        fontWeight: '800',
    },
    logoutButton: {
        alignSelf: 'flex-start',
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
        backgroundColor: '#fee2e2',
        borderWidth: 1,
        borderColor: '#fecaca',
    },
    logoutButtonText: {
        color: '#dc2626',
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
    cardAuthor: {
        marginTop: 6,
        fontSize: 14,
        color: '#2563eb',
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
    errorText: {
        color: '#dc2626',
        fontWeight: '600',
    },
    emptyText: {
        color: '#6b7280',
    },
    managementButton: {
        height: 44,
        marginBottom: 10,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4f46e5',
    },
    managementButtonText: {
        color: '#ffffff',
        fontWeight: '800',
    },
});