import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme/tokens';
import { Icon } from './Icon';
import { Text } from './Text';

type InlineStatusTone = 'saving' | 'success' | 'error';

interface InlineStatusProps {
  message: string;
  tone: InlineStatusTone;
}

/**
 * Presents operation feedback with a compact semantic icon and text color.
 * Story_009 unifies saving, success, and error feedback on Settings.
 */
export function InlineStatus({ message, tone }: InlineStatusProps) {
  const icon = tone === 'saving'
    ? 'time-outline'
    : tone === 'success'
      ? 'checkmark-circle-outline'
      : 'alert-circle-outline';
  const color = tone === 'saving'
    ? colors.textMuted
    : tone === 'success'
      ? colors.accentText
      : colors.errorText;

  return (
    <View style={styles.container}>
      <Icon name={icon} size={14} color={color} />
      <Text size="sm" color={color}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
