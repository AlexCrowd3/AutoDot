import React, { useState, useEffect } from "react";
import { 
    View, 
    Text, 
    StyleSheet, 
    TouchableOpacity, 
    SafeAreaView,
    ActivityIndicator 
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "../styles/Colors";
import Typography from "../styles/Typography";

import BackIcon from "../components/icons/BackIcon";
import ProfileIcon from "../components/icons/ProfileIcon";

export default function ProfileScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState({
        name: "",
        ratings: 0
    });

    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        try {
            const user = await AsyncStorage.getItem('user');
            if (user) {
                const parsedUser = JSON.parse(user);
                setUserData(parsedUser);
                setIsLoggedIn(true);
            } else {
                setIsLoggedIn(false);
            }
        } catch (error) {
            console.error('Ошибка проверки авторизации:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem('user');
            setIsLoggedIn(false);
        } catch (error) {
            console.error('Ошибка выхода:', error);
        }
    };

    const handleLoginPress = () => {
        navigation.navigate('Authorization');
    };

    const handleBackPress = () => {
        navigation.goBack();
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Верхняя панель */}
            <View style={[styles.topPanel, { paddingTop: insets.top + 10 }]}>
                <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                    <BackIcon color={Colors.grey[80]} />
                    <Text style={styles.backText}>Профиль</Text>
                </TouchableOpacity>
            </View>

            {isLoggedIn ? (
                <View style={styles.loggedInContainer}>
                    <View style={{padding: 40, backgroundColor: Colors.grey[10], borderRadius: 200, marginBottom: 20,}}>
                        <ProfileIcon size={32}/>
                    </View>
                    <Text style={styles.userNameLarge}>{userData.name}</Text>

                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Text style={styles.logoutText}>Выйти из профиля</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.guestContainer}>
                    <Text style={styles.guestTitle}>
                        Вы пока не авторизировались{'\n'}в системе
                    </Text>

                    <TouchableOpacity style={styles.loginButton} onPress={handleLoginPress}>
                        <Text style={styles.loginButtonText}>Войти в профиль</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
    },

    topPanel: {
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: Colors.background,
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

    // Авторизованное состояние (Profile.png)
    loggedInContainer: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 80,
    },

    userNameLarge: {
        ...Typography.title,
        fontSize: 32,
        color: Colors.grey[100],
        marginBottom: 12,
        fontWeight: '600',
    },

    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 40,
    },

    ratingCountLarge: {
        ...Typography.title,
        fontSize: 20,
        color: Colors.grey[80],
        fontWeight: '500',
    },

    ratingLabelLarge: {
        ...Typography.body,
        fontSize: 18,
        color: Colors.grey[70],
    },

    starLarge: {
        fontSize: 24,
        color: Colors.rating,
        marginLeft: 4,
    },

    logoutButton: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderRadius: 20,
        alignItems: 'center',
    },

    logoutText: {
        ...Typography.button,
        fontSize: 16,
        color: Colors.white[100],
    },

    // Неавторизованное состояние (Profile-1.png)
    guestContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        marginTop: -40,
    },

    guestTitle: {
        ...Typography.title,
        fontSize: 24,
        color: Colors.grey[80],
        textAlign: 'center',
        lineHeight: 34,
        marginBottom: 32,
        fontWeight: '500',
    },

    loginButton: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
    },

    loginButtonText: {
        ...Typography.button,
        fontSize: 16,
        color: Colors.white[100],
        fontWeight: '600',
    },
});