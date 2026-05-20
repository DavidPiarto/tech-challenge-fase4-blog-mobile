import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AuthData, User } from '../types/auth';

const TOKEN_KEY = '@challenge:token';
const USER_KEY = '@challenge:user';

export async function saveAuthData(token: string, user: User) {
    await AsyncStorage.multiSet([
        [TOKEN_KEY, token],
        [USER_KEY, JSON.stringify(user)],
    ]);
}

export async function getAuthData(): Promise<AuthData> {
    const [[, token], [, storedUser]] = await AsyncStorage.multiGet([
        TOKEN_KEY,
        USER_KEY,
    ]);

    if (!token || !storedUser) {
        return {
            token: null,
            user: null,
        };
    }

    try {
        return {
            token,
            user: JSON.parse(storedUser) as User,
        };
    } catch {
        await clearAuthData();

        return {
            token: null,
            user: null,
        };
    }
}

export async function clearAuthData() {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}