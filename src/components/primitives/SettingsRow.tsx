import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme/tokens';
import { Icon } from './Icon';
import { Text } from './Text';

interface SettingsRowProps {
  icon: React.ComponentProps<typeof Icon>['name'];
  label: string;
  right?: ReactNode;
  showDivider?: boolean;
}

/**
 * Renders a compact Settings label with an optional aligned value or control.
 * Story_009 standardizes APP and ACCOUNT rows and truncates long right-side values.
 */
export function SettingsRow({ icon, label, right, showDivider = false }: SettingsRowProps) {
  return (
    <View>
      <View style={styles.row}>
        <View style={styles.label}>
          <Icon name={icon} size={20} color={colors.textMuted} />
          <Text weight="medium" numberOfLines={1}>{label}</Text>
        </View>
        {right !== undefined && <View style={styles.right}>{right}</View>}
      </View>
      {showDivider && <View style={styles.divider} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  right: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-end',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.hairline,
  },
});
