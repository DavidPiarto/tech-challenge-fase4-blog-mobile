import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getPosts, searchPosts } from '../services/posts.service';
import type { Post } from '../types/post';
import { getPostId } from '../types/post';
import type { RootStackParamList } from '../navigation/AppRoutes';

type Props = NativeStackScreenProps<RootStackParamList, 'PostsList'>;

export function PostsListScreen({ navigation }: Props) {
    const [posts, setPosts] = useState<Post[]>([]);
    const [search, setSearch] = useState('');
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

    async function handleSearch() {
        const query = search.trim();

        if (!query) {
            await loadPosts();
            return;
        }

        try {
            setLoading(true);
            setErrorMessage('');

            const data = await searchPosts(query);
            setPosts(data);
        } catch {
            setPosts([]);
            setErrorMessage('Nenhum post encontrado para essa busca.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPosts();
    }, []);

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Blog FIAP</Text>
            <Text style={styles.subtitle}>Lista de postagens</Text>

            <Pressable style={styles.adminButton} onPress={() => navigation.navigate('Login')}>
                <Text style={styles.adminButtonText}>Área administrativa</Text>
            </Pressable>

            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Buscar posts…"
                    value={search}
                    onChangeText={setSearch}
                    onSubmitEditing={handleSearch}
                />

                <Pressable style={styles.searchButton} onPress={handleSearch}>
                    <Text style={styles.searchButtonText}>Buscar</Text>
                </Pressable>
            </View>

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
                        const description =
                            item.content.length > 120
                                ? `${item.content.slice(0, 120)}…`
                                : item.content;

                        return (
                            <Pressable
                                style={styles.card}
                                onPress={() => navigation.navigate('PostDetails', { postId })}
                            >
                                <Text style={styles.cardTitle}>{item.title}</Text>
                                <Text style={styles.cardAuthor}>Autor: {item.author}</Text>
                                <Text style={styles.cardDescription}>{description}</Text>
                            </Pressable>
                        );
                    }}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>Nenhum post disponível.</Text>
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
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#111827',
    },
    subtitle: {
        marginTop: 4,
        marginBottom: 20,
        fontSize: 16,
        color: '#4b5563',
    },
    searchContainer: {
        gap: 10,
        marginBottom: 20,
    },
    input: {
        height: 46,
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 10,
        paddingHorizontal: 12,
        backgroundColor: '#ffffff',
    },
    searchButton: {
        height: 46,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2563eb',
    },
    searchButtonText: {
        color: '#ffffff',
        fontWeight: '700',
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
        fontWeight: '700',
        color: '#111827',
    },
    cardAuthor: {
        marginTop: 6,
        fontSize: 14,
        color: '#2563eb',
    },
    cardDescription: {
        marginTop: 8,
        fontSize: 14,
        color: '#4b5563',
        lineHeight: 20,
    },
    errorText: {
        color: '#dc2626',
        fontWeight: '600',
    },
    emptyText: {
        color: '#6b7280',
    },
    adminButton: {
        height: 44,
        marginBottom: 16,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#111827',
    },
    adminButtonText: {
        color: '#ffffff',
        fontWeight: '800',
    },
});