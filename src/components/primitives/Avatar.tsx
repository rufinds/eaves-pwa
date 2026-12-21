import { View, Image, StyleSheet } from 'react-native';
import { Text } from './Text';
import { colors, radius } from '../../theme/tokens';

interface AvatarProps {
  uri?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'square';
}

/**
 * Displays a profile image or stable initials fallback.
 * Story_007 adds the square profile presentation while preserving existing sizes.
 */
export function Avatar({ uri, name, size = 'md', shape = 'circle' }: AvatarProps) {
  const initials = name
    ? name.split(' ').map((part) => part[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  if (uri !== undefined) {
    return <Image source={{ uri }} style={[styles.base, styles[size], shape === 'square' && styles.square]} />;
  }

  return (
    <View style={[styles.base, styles[size], shape === 'square' && styles.square, styles.fallback]}>
      <Text size="sm">{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 999, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  fallback: { backgroundColor: colors.surfaceVariant },
  sm: { width: 32, height: 32 },
  md: { width: 48, height: 48 },
  lg: { width: 80, height: 80 },
  square: { borderRadius: radius.md },
});
