import { Platform } from 'react-native';

// Comfortaa - одинаковые названия для обеих платформ
const Fonts = {
  Bold: 'Comfortaa-Bold',
  SemiBold: 'Comfortaa-SemiBold',
  Medium: 'Comfortaa-Medium',
  Regular: 'Comfortaa-Regular',
};

const Typography = {
  // Заголовки (самые крупные)
  h1: {
    fontFamily: Fonts.Bold,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: Platform.OS === 'ios' ? '700' : undefined,
  },
  h2: {
    fontFamily: Fonts.Bold,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: Platform.OS === 'ios' ? '700' : undefined,
  },
  h3: {
    fontFamily: Fonts.Bold,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: Platform.OS === 'ios' ? '700' : undefined,
  },
  
  // Основной заголовок из твоего дизайна (title)
  title: {
    fontFamily: Fonts.Bold,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: Platform.OS === 'ios' ? '700' : undefined,
  },
  
  // Кнопки
  button: {
    fontFamily: Fonts.Bold,
    fontSize: 20,
    lineHeight: 22,
    fontWeight: Platform.OS === 'ios' ? '700' : undefined,
  },
  
  // Основной текст
  body: {
    fontFamily: Fonts.Medium,
    fontSize: 16,
    lineHeight: 28,
    fontWeight: Platform.OS === 'ios' ? '500' : undefined,
  },
  
  // Подзаголовки
  subtitle: {
    fontFamily: Fonts.Medium,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: Platform.OS === 'ios' ? '500' : undefined,
  },
  
  // Основной Caption
  caption: {
    fontFamily: Fonts.Regular,
    fontSize: 14,
    lineHeight: 24,
    fontWeight: 'normal',
  },
  
  // Для совместимости со старыми названиями (если нужно)
  body_text: {
    fontFamily: Fonts.Medium,
    fontSize: 16,
    lineHeight: 28,
    fontWeight: Platform.OS === 'ios' ? '500' : undefined,
  },
  caption_primary: {
    fontFamily: Fonts.Regular,
    fontSize: 14,
    lineHeight: 24,
    fontWeight: 'normal',
  },
  caption_secondary: {
    fontFamily: Fonts.Regular,
    fontSize: 14,
    lineHeight: 24,
    fontWeight: 'normal',
  },
  subheadline_semibold: {
    fontFamily: Fonts.SemiBold,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: Platform.OS === 'ios' ? '600' : undefined,
  },
  subheadline_regular: {
    fontFamily: Fonts.Regular,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: 'normal',
  },
};

export default Typography;