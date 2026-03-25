import { StyleSheet, Text, type TextProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  className,
  ...rest
}: ThemedTextProps & { className?: string }) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');

  const getTypeClasses = () => {
    switch (type) {
      case 'default':
        return 'text-base leading-6';
      case 'defaultSemiBold':
        return 'text-base leading-6 font-semibold';
      case 'title':
        return 'text-2xl font-bold leading-8';
      case 'subtitle':
        return 'text-xl font-bold';
      case 'link':
        return 'text-base leading-7 text-cyan-600';
      default:
        return '';
    }
  };

  return (
    <Text
      className={`${getTypeClasses()} ${className || ''}`}
      style={[{ color }, style]}
      {...rest}
    />
  );
}

