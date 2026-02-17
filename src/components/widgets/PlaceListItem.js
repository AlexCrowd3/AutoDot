import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
} from "react-native";
import Colors from "../../styles/Colors";
import Typography from "../../styles/Typography";

export default function PlaceListItem({ place, onPress }) {
    const getCategoryName = (categoryId) => {
        switch (categoryId) {
            case 1: return "Автомойка";
            case 2: return "Шиномонтаж";
            case 3: return "СТО";
            default: return "Автомойка";
        }
    };

    return (
        <TouchableOpacity style={styles.item} onPress={() => onPress(place)}>
            {place.avatar_url ? (
                <Image source={{ uri: place.avatar_url }} style={styles.avatar} />
            ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                    <Text style={styles.avatarText}>
                        {place.name?.charAt(0) || "?"}
                    </Text>
                </View>
            )}

            <View style={styles.content}>
                <Text style={styles.name} numberOfLines={1}>
                    {place.name}
                </Text>
                <Text style={styles.category} numberOfLines={1}>
                    {getCategoryName(place.category_id)}
                </Text>
                <Text style={styles.address} numberOfLines={1}>
                    {place.address}
                </Text>
            </View>

            <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>
                    {place.rating ? place.rating.toFixed(1) : "5.0"}
                </Text>
                <Text style={styles.star}>★</Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        gap: 10,
        marginTop: 10,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: Colors.backgroundSecondary,
    },
    avatarPlaceholder: {
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: Colors.white[100],
        fontSize: 20,
        fontWeight: '700',
    },
    content: {
        flex: 1,
        gap: 5,
    },
    name: {
        ...Typography.subheadline_semibold,
        color: Colors.textPrimary,
        fontSize: 16,
        lineHeight: 16,
    },
    category: {
        ...Typography.caption_secondary,
        color: Colors.textSecondary,
        fontSize: 13,
        lineHeight: 13,
    },
    address: {
        ...Typography.caption_secondary,
        color: Colors.textTertiary,
        fontSize: 12,
        lineHeight: 12,
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 2,
    },
    ratingText: {
        color: Colors.white[100],
        fontSize: 12,
        fontWeight: '700',
    },
    star: {
        color: Colors.white[100],
        fontSize: 12,
    },
});