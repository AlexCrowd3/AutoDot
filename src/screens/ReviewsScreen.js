import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
    RefreshControl
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from "../lib/supabase";
import Colors from "../styles/Colors";
import Typography from "../styles/Typography";
import BackIcon from "../components/icons/BackIcon";

export default function ReviewsScreen({ navigation, route }) {
    const { place, onReviewAdded } = route.params;
    const insets = useSafeAreaInsets();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [user, setUser] = useState(null);
    const [averageRating, setAverageRating] = useState(place.rating || 0);

    useEffect(() => {
        loadUser();
        loadReviews();
    }, []);

    const loadUser = async () => {
        const userJson = await AsyncStorage.getItem('user');
        if (userJson) setUser(JSON.parse(userJson));
    };

    const loadReviews = async (showLoader = true) => {
        if (showLoader) setLoading(true);
        try {
            const { data, error } = await supabase
                .from('reviews')
                .select(`
                    *,
                    users:user_id (username)
                `)
                .eq('place_id', place.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setReviews(data || []);
            
            // Вычисляем средний рейтинг
            if (data && data.length > 0) {
                const sum = data.reduce((acc, curr) => acc + curr.rating, 0);
                const avg = sum / data.length;
                setAverageRating(parseFloat(avg.toFixed(1)));
            } else {
                setAverageRating(0);
            }
        } catch (error) {
            console.error('Ошибка загрузки отзывов:', error);
        } finally {
            if (showLoader) setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadReviews(false);
    };

    const handleAddReview = () => {
        if (!user) {
            Alert.alert(
                'Требуется авторизация',
                'Чтобы оставить отзыв, войдите в профиль',
                [
                    { text: 'Отмена', style: 'cancel' },
                    { text: 'Войти', onPress: () => navigation.navigate('Authorization') }
                ]
            );
            return;
        }
        navigation.navigate('CreateReview', { 
            place, 
            onReviewAdded: () => {
                loadReviews(false);
                if (onReviewAdded) onReviewAdded();
            } 
        });
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <BackIcon color={Colors.grey[80]} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{place.name}</Text>
                <View style={{ width: 24 }} />
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
            ) : (
                <ScrollView 
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                >
                    {reviews.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyTitle}>Тут пока нет отзывов!</Text>
                        </View>
                    ) : (
                        <>
                            {/* Сводка рейтинга */}
                            <View style={styles.ratingSummary}>
                                <Text style={styles.ratingAverage}>
                                    {averageRating > 0 ? averageRating : '0'}
                                </Text>
                                <Text style={styles.ratingTotal}>
                                    на основе {reviews.length} {reviews.length === 1 ? 'отзыва' : 'отзывов'}
                                </Text>
                            </View>
                            
                            {reviews.map((review) => (
                                <View key={review.id} style={styles.reviewCard}>
                                    <View style={styles.reviewHeader}>
                                        <Text style={styles.reviewerName}>
                                            {review.users?.username || 'Пользователь'}
                                        </Text>
                                        <View style={styles.reviewRating}>
                                            <Text style={styles.ratingValue}>{review.rating}</Text>
                                            <Text style={styles.star}>★</Text>
                                        </View>
                                    </View>
                                    <Text style={styles.reviewDate}>{formatDate(review.created_at)}</Text>
                                    <Text style={styles.reviewText}>{review.text}</Text>
                                </View>
                            ))}
                        </>
                    )}
                </ScrollView>
            )}

            <View style={styles.footer}>
                <TouchableOpacity style={styles.addButton} onPress={handleAddReview}>
                    <Text style={styles.addButtonText}>Оставить отзыв</Text>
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
        flex: 1,
        textAlign: 'center',
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyTitle: {
        ...Typography.title,
        fontSize: 18,
        color: Colors.grey[60],
        textAlign: 'center',
    },
    ratingSummary: {
        alignItems: 'center',
        marginBottom: 24,
        paddingVertical: 16,
        backgroundColor: Colors.grey[10],
        borderRadius: 16,
    },
    ratingAverage: {
        ...Typography.h1,
        fontSize: 36,
        color: Colors.primary,
        fontWeight: '700',
    },
    ratingTotal: {
        ...Typography.caption_secondary,
        fontSize: 14,
        color: Colors.grey[60],
        marginTop: 4,
    },
    reviewCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        backgroundColor: Colors.backgroundSecondary,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    reviewerName: {
        ...Typography.subheadline_semibold,
        fontSize: 16,
        color: Colors.grey[100],
    },
    reviewRating: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 2,
    },
    ratingValue: {
        color: Colors.white[100],
        fontSize: 12,
        fontWeight: '700',
    },
    star: {
        color: Colors.white[100],
        fontSize: 12,
    },
    reviewDate: {
        ...Typography.caption_secondary,
        fontSize: 12,
        color: Colors.grey[60],
        marginBottom: 8,
    },
    reviewText: {
        ...Typography.body,
        fontSize: 14,
        color: Colors.grey[90],
        lineHeight: 20,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.background,
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    addButton: {
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
    },
    addButtonText: {
        ...Typography.button,
        fontSize: 16,
        color: Colors.white[100],
    },
});