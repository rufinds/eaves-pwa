import { Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Icon } from './primitives/Icon';
import { colors, layout, radius } from '../theme/tokens';

/**
 * Back button for the navigation header. Falls back to the home screen when
 * the page was opened directly (no history), e.g. from a shared link.
 */
export function HeaderBackButton() {
  /** Story_007: navigates to prior history or home, never rendering a plain text back control. */
  const handlePress = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel="Back"
      testID="header-back-button"
      style={({ pressed }) => [styles.base, pressed && styles.pressed]}
    >
      <Icon name="chevron-back" size={22} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: layout.iconButton,
    height: layout.iconButton,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
});