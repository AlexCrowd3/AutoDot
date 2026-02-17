import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ImageBackground,
    Animated,
    Easing,
    Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Colors from '../styles/Colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import InfoIcon from '../components/icons/InfoIcon';
import Typography from '../styles/Typography';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();

    // Анимации
    const titleOpacity = useRef(new Animated.Value(0)).current;
    const titleScale = useRef(new Animated.Value(0.9)).current;
    const bottomPanelTranslateY = useRef(new Animated.Value(height)).current;

    useEffect(() => {
        // Анимация заголовка (0-1 сек)
        Animated.parallel([
            Animated.timing(titleOpacity, {
                toValue: 1,
                duration: 1000,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(titleScale, {
                toValue: 1,
                duration: 1000,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
        ]).start();

        // Анимация нижней плашки (1-2 сек)
        Animated.timing(bottomPanelTranslateY, {
            toValue: 0,
            duration: 1000,
            delay: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        }).start();

        // Переход на главную через 3 секунды
        const timer = setTimeout(() => {
            navigation.replace('Home');
        }, 3000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <ImageBackground
            source={require('../assets/images/SplashBackground.png')}
            style={styles.background}
            resizeMode="cover"
        >
            <View style={styles.overlay}>
                {/* Верхний текст (появляется сразу) */}
                <View style={[styles.topSection, {top: insets.top + 20}]}>
                    <InfoIcon color={Colors.grey[80]} />
                    <Text style={styles.topText}>
                        Приложение для поиска автомоек, шиномонтажей и станции техобслуживания.
                    </Text>
                </View>

                {/* Овал фона для нижней плашки */}
                <View style={[styles.ovalBackground, { backgroundColor: Colors.primary }]} />

                {/* Нижняя плашка */}
                <Animated.View
                    style={[
                        styles.bottomOval,
                        {
                            transform: [{ translateY: bottomPanelTranslateY }],
                        }
                    ]}
                >
                    <Text style={styles.bottomTitle}>
                        Авто Точка
                    </Text>
                    <Text style={styles.bottomSubtitle}>
                        Тут ты сможешь найти то, что тебе нужно!
                    </Text>
                </Animated.View>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        width: width,
        height: height,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    topSection: {
        position: 'absolute',
        left: 20,
        right: 20,
        alignItems: 'center',
        paddingHorizontal: 20,
        backgroundColor: Colors.white[70],
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 20,
        borderRadius: 20,
        gap: 10,
        zIndex: 2,
    },
    topText: {
        color: Colors.grey[80],
        ...Typography.caption_secondary,
        lineHeight: 15,
        flex: 1,
    },
    centerSection: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mainTitle: {
        color: '#FFFFFF',
        fontSize: 36,
        fontFamily: 'Comfortaa-Bold',
        textAlign: 'center',
        letterSpacing: 2,
    },
    bottomOval: {
        position: 'absolute',
        bottom: -130,
        left: -width * 0.4,
        right: -width * 0.4,
        backgroundColor: Colors.primary,
        borderTopLeftRadius: width * 0.8,
        borderTopRightRadius: width * 0.8,
        height: height * 0.4,
        alignItems: 'center',
        paddingTop: 40,
        paddingHorizontal: 40,
    },
    bottomPanel: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 32,
        paddingTop: 32,
        paddingBottom: 48,
        alignItems: 'center',
        zIndex: 3,
    },
    bottomTitle: {
        color: Colors.white[100],
        fontSize: 28,
        fontFamily: 'Comfortaa-Bold',
        marginBottom: 8,
    },
    bottomSubtitle: {
        color: Colors.white[80],
        ...Typography.caption,
        width: width - 40,
        textAlign: 'center',
        lineHeight: 16,
    },
});