import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from "../lib/supabase";
import Colors from "../styles/Colors";
import Typography from "../styles/Typography";
import BackIcon from "../components/icons/BackIcon";

export default function CreateReviewScreen({ navigation, route }) {
    const { place, onReviewAdded } = route.params || {};
    const insets = useSafeAreaInsets();
    const [rating, setRating] = useState(0);
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const userJson = await AsyncStorage.getItem('user');
            if (userJson) {
                setUser(JSON.parse(userJson));
            } else {
                Alert.alert('Ошибка', 'Необходимо авторизоваться');
                navigation.goBack();
            }
        } catch (error) {
            console.error('Error loading user:', error);
        }
    };

    const handleSubmit = async () => {
        if (rating === 0) {
            Alert.alert('Ошибка', 'Поставьте оценку');
            return;
        }
        if (!text.trim()) {
            Alert.alert('Ошибка', 'Напишите отзыв');
            return;
        }
        if (!user) {
            Alert.alert('Ошибка', 'Необходимо авторизоваться');
            return;
        }

        try {
            setLoading(true);
            
            const { data, error } = await supabase
                .from('reviews')
                .insert([
                    {
                        user_id: user.id,
                        place_id: place.id,
                        rating: rating,
                        text: text.trim(),
                    }
                ])
                .select();

            if (error) throw error;

            if (onReviewAdded) {
                onReviewAdded();
            }
            
            Alert.alert('Успех', 'Отзыв добавлен', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error('Error saving review:', error);
            Alert.alert('Ошибка', error.message || 'Не удалось сохранить отзыв');
        } finally {
            setLoading(false);
        }
    };

    const getRatingText = () => {
        switch(rating) {
            case 1: return 'Ужасно';
            case 2: return 'Плохо';
            case 3: return 'Нормально';
            case 4: return 'Хорошо';
            case 5: return 'Отлично';
            default: return 'Нажмите на звезду, чтобы оценить';
        }
    };

    const renderStars = () => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <TouchableOpacity
                    key={i}
                    onPress={() => setRating(i)}
                    disabled={loading}
                    style={styles.starButton}
                >
                    <Text style={[styles.starIcon, i <= rating && styles.starSelected]}>
                        ★
                    </Text>
                </TouchableOpacity>
            );
        }
        return stars;
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <BackIcon color={Colors.grey[80]} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Оставить отзыв</Text>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.content}>
                <Text style={styles.placeName}>{place.name}</Text>

                <Text style={styles.label}>Отзыв</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    numberOfLines={4}
                    placeholder="Напишите о своих впечатлениях..."
                    placeholderTextColor={Colors.grey[50]}
                    value={text}
                    onChangeText={setText}
                    editable={!loading}
                />

                <Text style={styles.label}>Выберите оценку</Text>
                <View style={styles.starsContainer}>
                    {renderStars()}
                </View>
                
                {/* Текст с оценкой */}
                <Text style={[
                    styles.ratingText,
                    rating === 1 && styles.rating1,
                    rating === 2 && styles.rating2,
                    rating === 3 && styles.rating3,
                    rating === 4 && styles.rating4,
                    rating === 5 && styles.rating5,
                ]}>
                    {getRatingText()}
                </Text>

                <TouchableOpacity
                    style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color={Colors.white[100]} />
                    ) : (
                        <Text style={styles.submitButtonText}>Оставить отзыв</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        ...Typography.title,
        fontSize: 18,
        color: Colors.grey[100],
    },
    content: {
        padding: 20,
    },
    placeName: {
        ...Typography.subheadline_semibold,
        fontSize: 18,
        color: Colors.grey[100],
        marginBottom: 24,
    },
    label: {
        ...Typography.caption_primary,
        fontSize: 14,
        color: Colors.grey[70],
        marginBottom: 8,
    },
    input: {
        ...Typography.body,
        fontSize: 16,
        color: Colors.grey[100],
        borderWidth: 1,
        borderColor: Colors.grey[30],
        borderRadius: 16,
        padding: 16,
        minHeight: 120,
        textAlignVertical: 'top',
        marginBottom: 24,
    },
    starsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 12,
    },
    starButton: {
        paddingHorizontal: 6,
    },
    starIcon: {
        fontSize: 40,
        color: Colors.grey[40],
    },
    starSelected: {
        color: Colors.rating,
    },
    ratingText: {
        ...Typography.subheadline_semibold,
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 32,
        color: Colors.grey[60],
    },
    rating1: {
        color: '#FF3B30', // Красный
    },
    rating2: {
        color: '#FF9500', // Оранжевый
    },
    rating3: {
        color: '#FFCC00', // Желтый
    },
    rating4: {
        color: '#34C759', // Салатовый
    },
    rating5: {
        color: '#28A745', // Зеленый
    },
    submitButton: {
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
    },
    submitButtonDisabled: {
        opacity: 0.7,
    },
    submitButtonText: {
        ...Typography.button,
        fontSize: 16,
        color: Colors.white[100],
    },
});