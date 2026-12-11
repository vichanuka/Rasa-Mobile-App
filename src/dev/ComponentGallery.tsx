/**
 * TEMPORARY (Step 1.4): a screen that shows every shared component so they can be
 * checked by hand on the emulator. Delete this folder once real screens exist.
 */
import { useState, type ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  selectThemeMode,
  toggleThemeMode,
} from '../features/settings/settingsSlice';
import {
  Button,
  EmptyState,
  ErrorState,
  Icon,
  LoadingState,
  TextField,
} from '../shared/components';
import { colors, spacing } from '../shared/theme/tokens';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-md">
      <Text className="text-title font-bold text-text dark:text-text-dark">
        {title}
      </Text>
      {children}
    </View>
  );
}

/** Fixed-height box so the full-area state components can be seen side by side. */
function StateBox({ children }: { children: ReactNode }) {
  return (
    <View className="h-72 overflow-hidden rounded-lg border border-border bg-surface dark:border-border-dark dark:bg-surface-dark">
      {children}
    </View>
  );
}

export function ComponentGallery() {
  const insets = useSafeAreaInsets();
  const [presses, setPresses] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [username, setUsername] = useState('');
  const [retries, setRetries] = useState(0);
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(selectThemeMode);

  const usernameError =
    username.length > 0 && username.length < 3
      ? 'Username must be at least 3 characters'
      : undefined;

  const fakeSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 2000);
  };

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerStyle={{
        gap: spacing.xl,
        padding: spacing.lg,
        paddingTop: insets.top + spacing.lg,
        paddingBottom: insets.bottom + spacing.xxl,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="flex-row items-center gap-sm">
        <Icon name="layers" color={colors.primary.DEFAULT} />
        <Text className="text-heading font-bold text-text dark:text-text-dark">
          Component gallery
        </Text>
      </View>

      {/* Step 2.1 check: value comes from the Redux store, button dispatches an action */}
      <Section title="Redux store">
        <Text className="text-body text-text dark:text-text-dark">
          settings.themeMode ={' '}
          <Text className="font-bold text-primary">{themeMode}</Text>
        </Text>
        <Button
          title="Dispatch toggleThemeMode()"
          variant="secondary"
          icon="repeat"
          onPress={() => dispatch(toggleThemeMode())}
        />
      </Section>

      <Section title="Buttons">
        <Button
          title={`Primary – pressed ${presses} times`}
          onPress={() => setPresses(count => count + 1)}
        />
        <Button
          title="Secondary with icon"
          variant="secondary"
          icon="heart"
          onPress={() => setPresses(count => count + 1)}
        />
        <Button
          title="Disabled"
          disabled
          onPress={() => setPresses(count => count + 1)}
        />
        <Button
          title={isSaving ? 'Saving…' : 'Tap to load for 2 s'}
          icon="save"
          loading={isSaving}
          onPress={fakeSave}
        />
      </Section>

      <Section title="Text fields">
        <TextField
          label="Username"
          icon="user"
          placeholder="Type 1–2 letters to see an error"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
          error={usernameError}
        />
        <TextField
          label="Password"
          icon="lock"
          placeholder="Tap the eye to show/hide"
          secureTextEntry
        />
        <TextField
          label="Email"
          icon="mail"
          placeholder="Always shows an error"
          keyboardType="email-address"
          autoCapitalize="none"
          error="Enter a valid email address"
        />
      </Section>

      <Section title="Loading state">
        <StateBox>
          <LoadingState message="Loading recipes…" />
        </StateBox>
      </Section>

      <Section title={`Error state – retried ${retries} times`}>
        <StateBox>
          <ErrorState onRetry={() => setRetries(count => count + 1)} />
        </StateBox>
      </Section>

      <Section title="Empty state">
        <StateBox>
          <EmptyState
            icon="heart"
            title="No favourites yet"
            message="Tap the heart on a recipe to save it here."
            actionLabel="Browse recipes"
            onAction={() => setPresses(count => count + 1)}
          />
        </StateBox>
      </Section>
    </ScrollView>
  );
}
