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

export default function RegistrationScreen({ navigation }) {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const insets = useSafeAreaInsets();

    const handleRegister = async () => {
        if (!login.trim() || !password.trim() || !confirmPassword.trim()) {
            Alert.alert('Ошибка', 'Заполните все поля');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Ошибка', 'Пароли не совпадают');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Ошибка', 'Пароль должен быть не менее 6 символов');
            return;
        }

        try {
            setLoading(true);
            
            // Проверяем, есть ли уже такой логин
            const { data: existingUser } = await supabase
                .from('users')
                .select('username')
                .eq('username', login.trim())
                .maybeSingle();

            if (existingUser) {
                throw new Error('Этот логин уже занят');
            }

            // Создаем нового пользователя в таблице users
            const { data, error } = await supabase
                .from('users')
                .insert([
                    {
                        username: login.trim(),
                        password: password.trim(), // В реальном проекте нужно хешировать!
                        avatar_url: null,
                        ratings_count: 0
                    }
                ])
                .select()
                .single();

            if (error) {
                console.error('Insert error:', error);
                throw new Error('Ошибка при регистрации');
            }

            if (data) {
                const userData = {
                    id: data.id,
                    username: data.username,
                    name: data.username,
                    avatar: data.avatar_url,
                    ratings: data.ratings_count || 0
                };
                await AsyncStorage.setItem('user', JSON.stringify(userData));
                
                Alert.alert(
                    'Успех', 
                    'Регистрация прошла успешно!',
                    [{ text: 'OK', onPress: () => navigation.replace('Home') }]
                );
            }
        } catch (error) {
            Alert.alert('Ошибка', error.message || 'Не удалось зарегистрироваться');
        } finally {
            setLoading(false);
        }
    };

    const handleLoginPress = () => {
        navigation.navigate('Authorization');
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
                            <Text style={styles.backText}>Регистрация</Text>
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

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Повторите пароль:</Text>
                            <TextInput
                                style={styles.input}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry
                                placeholder="********"
                                placeholderTextColor={Colors.grey[50]}
                                editable={!loading}
                            />
                        </View>

                        <TouchableOpacity 
                            style={[styles.registerButton, loading && styles.registerButtonDisabled]} 
                            onPress={handleRegister}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={Colors.white[100]} />
                            ) : (
                                <Text style={styles.registerButtonText}>Зарегистрироваться</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.loginContainer}>
                            <Text style={styles.loginText}>Уже есть аккаунт? </Text>
                            <TouchableOpacity onPress={handleLoginPress} disabled={loading}>
                                <Text style={styles.loginLink}>Войти</Text>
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
    registerButton: {
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 32,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    registerButtonDisabled: {
        opacity: 0.7,
    },
    registerButtonText: {
        ...Typography.button,
        color: Colors.white[100],
        fontSize: 16,
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 'auto',
        paddingBottom: 30,
    },
    loginText: {
        ...Typography.body,
        color: Colors.grey[70],
        fontSize: 15,
    },
    loginLink: {
        ...Typography.body,
        color: Colors.primary,
        fontSize: 15,
        fontWeight: '600',
    },
});