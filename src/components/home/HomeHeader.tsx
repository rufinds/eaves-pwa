import { View, Text, StyleSheet } from 'react-native';
import { IconButton } from '../primitives/IconButton';
import { Row } from '../primitives/Row';
import { colors, fontSize, spacing } from '../../theme/tokens';

interface HomeHeaderProps {
  greeting: string;
  subGreeting: string;
  onLogout: () => void;
  onSettings: () => void;
}

/**
 * Displays home identity and navigation actions.
 * Story_001: provides the reachable entry to the authenticated profile settings route.
 */
export function HomeHeader({ greeting, subGreeting, onLogout, onSettings }: HomeHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.texts}>
        <Text style={styles.greeting} accessibilityRole="header">{greeting}</Text>
        <Text style={styles.subGreeting} numberOfLines={2}>{subGreeting}</Text>
      </View>
      <Row gap="xs">
        <IconButton
          icon="settings-outline"
          onPress={onSettings}
          accessibilityLabel="Open profile settings"
          testID="settings-button"
        />
        <IconButton
          icon="log-out-outline"
          onPress={onLogout}
          accessibilityLabel="Log out"
          testID="logout-button"
        />
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  texts: { flex: 1 },
  greeting: { fontSize: fontSize.xxl, lineHeight: 30, fontWeight: '700', color: colors.text },
  subGreeting: { fontSize: fontSize.md, color: colors.textMuted, marginTop: 3 },
});