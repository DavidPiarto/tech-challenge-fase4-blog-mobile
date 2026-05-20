import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { AdminPostsScreen } from '../screens/AdminPostsScreen';
import { CreatePostScreen } from '../screens/CreatePostScreen';
import { CreateStudentScreen } from '../screens/CreateStudentScreen';
import { CreateTeacherScreen } from '../screens/CreateTeacherScreen';
import { EditPostScreen } from '../screens/EditPostScreen';
import { EditStudentScreen } from '../screens/EditStudentScreen';
import { EditTeacherScreen } from '../screens/EditTeacherScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { PostDetailsScreen } from '../screens/PostDetailsScreen';
import { PostsListScreen } from '../screens/PostsListScreen';
import { StudentsListScreen } from '../screens/StudentsListScreen';
import { TeachersListScreen } from '../screens/TeachersListScreen';

export type RootStackParamList = {
    PostsList: undefined;
    PostDetails: {
        postId: string;
    };
    Login: undefined;
    AdminPosts: undefined;
    CreatePost: undefined;
    EditPost: {
        postId: string;
    };
    TeachersList: undefined;
    CreateTeacher: undefined;
    EditTeacher: {
        teacherId: string;
    };
    StudentsList: undefined;
    CreateStudent: undefined;
    EditStudent: {
        studentId: string;
    };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function Routes() {
    const { isAuthenticated } = useAuth();

    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="PostsList"
                screenOptions={{
                    headerShown: false,
                }}
            >
                <Stack.Screen name="PostsList" component={PostsListScreen} />
                <Stack.Screen name="PostDetails" component={PostDetailsScreen} />
                <Stack.Screen name="Login" component={LoginScreen} />

                {isAuthenticated && (
                    <>
                        <Stack.Screen name="AdminPosts" component={AdminPostsScreen} />
                        <Stack.Screen name="CreatePost" component={CreatePostScreen} />
                        <Stack.Screen name="EditPost" component={EditPostScreen} />

                        <Stack.Screen name="TeachersList" component={TeachersListScreen} />
                        <Stack.Screen name="CreateTeacher" component={CreateTeacherScreen} />
                        <Stack.Screen name="EditTeacher" component={EditTeacherScreen} />

                        <Stack.Screen name="StudentsList" component={StudentsListScreen} />
                        <Stack.Screen name="CreateStudent" component={CreateStudentScreen} />
                        <Stack.Screen name="EditStudent" component={EditStudentScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export function AppRoutes() {
    return (
        <AuthProvider>
            <Routes />
        </AuthProvider>
    );
}