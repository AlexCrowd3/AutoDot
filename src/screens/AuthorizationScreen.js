import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    ActivityIndicator
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from "../lib/supabase";
import Colors from "../styles/Colors";
import Typography from "../styles/Typography";
import BackIcon from "../components/icons/BackIcon";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AuthorizationScreen({ navigation }) {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const insets = useSafeAreaInsets();

    const handleLogin = async () => {
        if (!login.trim() || !password.trim()) {
            Alert.alert('Ошибка', 'Заполните все поля');
            return;
        }

        try {
            setLoading(true);
            
            // Ищем пользователя по логину и паролю в таблице users
            const { data: user, error } = await supabase
                .from('users')
                .select('id, username, avatar_url, ratings_count')
                .eq('username', login.trim())
                .eq('password', password.trim())
                .maybeSingle();

            if (error) {
                console.error('Login error:', error);
                throw new Error('Ошибка при входе');
            }

            if (!user) {
                throw new Error('Неверный логин или пароль');
            }

            // Успешный вход
            const userData = {
                id: user.id,
                username: user.username,
                name: user.username,
                avatar: user.avatar_url,
                ratings: user.ratings_count || 0
            };
            await AsyncStorage.setItem('user', JSON.stringify(userData));
            
            navigation.replace('Home');

        } catch (error) {
            Alert.alert('Ошибка', error.message || 'Неверный логин или пароль');
        } finally {
            setLoading(false);
        }
    };

    const handleGuestContinue = () => {
        navigation.replace('Home');
    };

    const handleRegisterPress = () => {
        navigation.navigate('Registration');
    };

    return (
        <SafeAreaView style={[styles.container, {paddingTop: insets.top, paddingBottom: insets.bottom}]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView 
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.topPanel}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <BackIcon color={Colors.grey[80]} />
                            <Text style={styles.backText}>Авторизация</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.content}>
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Логин:</Text>
                            <TextInput
                                style={styles.input}
                                value={login}
                                onChangeText={setLogin}
                                placeholder="Иван Иванов"
                                placeholderTextColor={Colors.grey[50]}
                                autoCapitalize="none"
                                editable={!loading}
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Пароль:</Text>
                            <TextInput
                                style={styles.input}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                placeholder="********"
                                placeholderTextColor={Colors.grey[50]}
                                editable={!loading}
                            />
                        </View>

                        <TouchableOpacity 
                            style={[styles.loginButton, loading && styles.loginButtonDisabled]} 
                            onPress={handleLogin}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={Colors.white[100]} />
                            ) : (
                                <Text style={styles.loginButtonText}>Войти</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.guestButton} 
                            onPress={handleGuestContinue}
                            disabled={loading}
                        >
                            <Text style={styles.guestText}>Продолжить как гость</Text>
                        </TouchableOpacity>

                        <View style={styles.registerContainer}>
                            <Text style={styles.registerText}>У вас ещё нет аккаунта? </Text>
                            <TouchableOpacity onPress={handleRegisterPress} disabled={loading}>
                                <Text style={styles.registerLink}>Зарегистрироваться</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    topPanel: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    backText: {
        ...Typography.title,
        fontSize: 20,
        color: Colors.grey[80],
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
    },
    inputContainer: {
        marginBottom: 32,
    },
    label: {
        ...Typography.caption_primary,
        color: Colors.grey[70],
        marginBottom: 8,
        fontSize: 14,
    },
    input: {
        ...Typography.body,
        color: Colors.grey[100],
        borderBottomWidth: 1,
        borderBottomColor: Colors.grey[30],
        paddingVertical: 8,
        fontSize: 16,
    },
    loginButton: {
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 24,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    loginButtonDisabled: {
        opacity: 0.7,
    },
    loginButtonText: {
        ...Typography.button,
        color: Colors.white[100],
        fontSize: 16,
    },
    guestButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
        marginBottom: 32,
    },
    guestText: {
        ...Typography.body,
        color: Colors.grey[60],
        fontSize: 15,
    },
    registerContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 'auto',
        paddingBottom: 30,
    },
    registerText: {
        ...Typography.body,
        color: Colors.grey[70],
        fontSize: 15,
    },
    registerLink: {
        ...Typography.body,
        color: Colors.primary,
        fontSize: 15,
        fontWeight: '600',
    },
});