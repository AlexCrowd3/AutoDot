import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Colors from "../../styles/Colors";
import Typography from "../../styles/Typography";
import { useNavigation } from '@react-navigation/native';

import BookmarkIcon from "../icons/BookmarkIcon";
import CloseIcon from "../icons/CloseIcon"
import InfoIcon from "../icons/InfoIcon"

export default function PlaceBottomCard({ place, onClose }) {
    const [isBookmarked, setIsBookmarked] = useState(false);
    const navigation = useNavigation();

    useEffect(() => {
        if (place) {
            checkIfBookmarked();
        }
    }, [place]);

    const checkIfBookmarked = async () => {
        try {
            const bookmarks = await getBookmarks();
            setIsBookmarked(bookmarks.some(item => item.id === place.id));
        } catch (error) {
            console.error('Ошибка проверки закладки:', error);
        }
    };

    const getBookmarks = async () => {
        try {
            const json = await AsyncStorage.getItem('bookmarks');
            return json ? JSON.parse(json) : [];
        } catch (error) {
            console.error('Ошибка получения закладок:', error);
            return [];
        }
    };

    const toggleBookmark = async () => {
        try {
            const bookmarks = await getBookmarks();
            let updatedBookmarks;

            if (isBookmarked) {
                updatedBookmarks = bookmarks.filter(item => item.id !== place.id);
            } else {
                const bookmarkItem = {
                    id: place.id,
                    name: place.name,
                    rating: place.rating,
                    category_name: place.category_name,
                    address: place.address
                };
                updatedBookmarks = [...bookmarks, bookmarkItem];
            }

            await AsyncStorage.setItem('bookmarks', JSON.stringify(updatedBookmarks));
            setIsBookmarked(!isBookmarked);

        } catch (error) {
            console.error('Ошибка сохранения закладки:', error);
        }
    };

    if (!place) {
        return (
            <View style={styles.toastWrap}>
                <InfoIcon />
                <Text style={styles.toastText}>
                    Тут будет отображаться информация о выбранной локации. Просто нажмите на любую метку.
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.card}>
            <View style={styles.topPanel}>
                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                    <Text style={styles.closeText}>Закрыть</Text>
                    <CloseIcon color={Colors.grey[80]} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.closeButton}
                    onPress={toggleBookmark}
                >
                    <BookmarkIcon
                        color={isBookmarked ? Colors.primary : Colors.grey[80]}
                    />
                </TouchableOpacity>
            </View>

            <View style={styles.headerRow}>
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                    <Text style={styles.avatarText}>
                        {place.name?.charAt(0) || "?"}
                    </Text>
                </View>

                <Text style={styles.title}>{place.name}</Text>

                <View style={styles.ratingBadge}>
                    <Text style={styles.ratingText}>
                        {place.rating ? place.rating.toFixed(1) : "5.0"}
                    </Text>
                    <Text style={styles.star}>★</Text>
                </View>
            </View>

            <View style={styles.categoryRow}>
                <Text style={styles.categoryLabel}>Категория</Text>

                <View style={styles.categoryChip}>
                    <Text style={styles.categoryChipText}>
                        {place.category_name || "Автомойки"}
                    </Text>
                </View>
            </View>

            <Text style={styles.desc}>
                {place.description || "Описание отсутствует"}
            </Text>

            <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate('Reviews', { place })}
            >
                <Text style={styles.buttonText}>Отзывы</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    toastWrap: {
        marginHorizontal: 20,
        paddingHorizontal: 20,
        paddingVertical: 10,
        justifyContent: 'space-between',
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
        backgroundColor: Colors.backgroundSecondary,
        borderRadius: 20,
    },

    toastText: {
        ...Typography.caption_primary,
        color: Colors.grey[80],
        fontSize: 10,
        lineHeight: 16,
        width: 'auto',
    },

    card: {
        paddingHorizontal: 22,
        paddingBottom: 24,
    },

    topPanel: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    closeButton: {
        alignSelf: "center",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.grey[10],
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: 20,
        marginBottom: 18,
        gap: 8,
    },

    closeText: {
        ...Typography.caption,
        color: Colors.grey[80],
    },

    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
    },

    title: {
        ...Typography.caption,
        color: Colors.grey[100],
        maxWidth: "60%",
    },

    ratingBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.primary,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 18,
        gap: 5,
    },

    ratingText: {
        fontSize: 14,
        fontWeight: "700",
        color: Colors.white[100],
    },

    star: {
        color: Colors.white[100],
        fontSize: 14,
    },

    avatar: {
        width: 40,
        height: 40,
        borderRadius: 30,
        backgroundColor: Colors.backgroundSecondary,
        alignItems: 'center',
        justifyContent: 'center'
    },

    avatarPlaceholder: {
        backgroundColor: Colors.primary,
    },

    avatarText: {
        color: Colors.white[100],
        fontSize: 16,
        fontWeight: '700',
    },

    categoryRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        marginTop: 18,
    },

    categoryLabel: {
        ...Typography.body_text,
    },

    categoryChip: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 7,
        borderRadius: 18,
    },

    categoryChipText: {
        ...Typography.body_text,
        color: Colors.white[100],
        fontSize: 14,
    },

    desc: {
        ...Typography.caption,
        marginTop: 20,
        color: Colors.grey[80],
    },

    button: {
        marginTop: 22,
        backgroundColor: "#FFA726",
        paddingVertical: 18,
        borderRadius: 22,
        alignItems: "center",
    },

    buttonText: {
        fontSize: 17,
        fontWeight: "700",
        color: Colors.white[100],
    },
});