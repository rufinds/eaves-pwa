import { Pressable, StyleSheet } from 'react-native';
import { Icon } from './primitives/Icon';
import { Row } from './primitives/Row';
import { Spinner } from './primitives/Spinner';
import { Text } from './primitives/Text';
import { colors, layout, radius, spacing } from '../theme/tokens';

interface StyledButtonProps {
  label: string;
  onPress: () => void;
  /** "outline" is the red outlined call-to-action used for tickets. */
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'default' | 'compact';
  icon?: React.ComponentProps<typeof Icon>['name'];
  isLoading?: boolean;
  disabled?: boolean;
  testID?: string;
}

/**
 * Renders a shared action button with optional compact sizing and disabled state.
 * Story_009 uses the compact size and change-aware disabled state for name saving.
 */
export function StyledButton({
  label,
  onPress,
  variant = 'primary',
  size = 'default',
  icon,
  isLoading = false,
  disabled = false,
  testID,
}: StyledButtonProps) {
  const isOutline = variant === 'outline';
  const contentColor = isOutline ? colors.primaryText : colors.white;
  const isDisabled = isLoading || disabled;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        size === 'compact' && styles.compact,
        (isDisabled || pressed) && styles.disabled,
      ]}
      testID={testID}
    >
      {isLoading ? (
        <Spinner size="small" color={colors.white} />
      ) : (
        <Row gap="xs">
          {icon !== undefined && <Icon name={icon} size={16} color={contentColor} />}
          <Text
            size={size === 'compact' ? 'sm' : 'md'}
            weight={isOutline ? 'semibold' : 'bold'}
            color={contentColor}
          >
            {label}
          </Text>
        </Row>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.touchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: { minHeight: 36, paddingHorizontal: spacing.md, borderRadius: radius.md },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primaryText,
    borderRadius: radius.md,
  },
  disabled: { opacity: 0.6 },
});