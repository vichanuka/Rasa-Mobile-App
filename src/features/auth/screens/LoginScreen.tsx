import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppDispatch } from '../../../app/hooks';
import type { AuthStackScreenProps } from '../../../navigation/types';
import { Button, Icon, TextField } from '../../../shared/components';
import { colors, spacing } from '../../../shared/theme/tokens';
import { useLoginMutation } from '../authApi';
import { getLoginErrorMessage } from '../authErrors';
import { startSession } from '../authThunks';
import { loginSchema, type LoginFormValues } from '../schemas';

export function LoginScreen({
  navigation,
  route,
}: AuthStackScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const prefillUsername = route.params?.prefillUsername;
  const [login] = useLoginMutation();

  const {
    control,
    handleSubmit,
    setValue,
    setFocus,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: prefillUsername ?? '', password: '' },
    // Check a field when the user leaves it, then re-check on every keystroke.
    mode: 'onTouched',
  });

  // Coming back from Register with a username: fill it in and jump to password.
  useEffect(() => {
    if (prefillUsername) {
      setValue('username', prefillUsername, { shouldValidate: true });
      setFocus('password');
    }
  }, [prefillUsername, setValue, setFocus]);

  // Only called when the schema passes. While this runs, `isSubmitting` is true.
  const onSubmit = async (values: LoginFormValues) => {
    const result = await login(values);

    if ('error' in result) {
      // A form-level error (not tied to one field). It is cleared on the next submit.
      setError('root.server', { message: getLoginErrorMessage(result.error) });
      return;
    }

    // Save the session in the Keychain and log in; the navigator then shows the tabs.
    await dispatch(startSession(result.data));
  };

  // Validates first; calls onSubmit only if every field passes.
  const submit = handleSubmit(onSubmit);

  return (
    <KeyboardAvoidingView
      // Edge-to-edge Android doesn't resize the window for the keyboard,
      // so add padding on both platforms.
      behavior="padding"
      className="flex-1 bg-background dark:bg-background-dark"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="flex-grow justify-center gap-xl p-xl"
        // Safe-area insets are only known at runtime, so they stay as a style.
        contentContainerStyle={{
          paddingTop: insets.top + spacing.xl,
          paddingBottom: insets.bottom + spacing.xl,
        }}
      >
        {/* Brand */}
        <View className="items-center gap-sm">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-primary dark:bg-primary-dark">
            <Icon name="book-open" size={36} color={colors.onPrimary} />
          </View>
          <Text className="text-display font-bold text-text dark:text-text-dark">
            Rasa
          </Text>
          <Text className="text-center text-body text-muted dark:text-muted-dark">
            Log in to discover and save recipes
          </Text>
        </View>

        {/* Form */}
        <View className="gap-lg">
          <Controller
            control={control}
            name="username"
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                label="Username"
                icon="user"
                placeholder="e.g. emilys"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => setFocus('password')}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                editable={!isSubmitting}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                label="Password"
                icon="lock"
                placeholder="Your password"
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={() => submit()}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                editable={!isSubmitting}
              />
            )}
          />

          {errors.root?.server ? (
            <View
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              className="flex-row items-center gap-sm rounded-md border border-danger bg-danger/10 p-md dark:border-danger-dark"
            >
              <Icon
                name="alert-circle"
                size={20}
                color={colors.danger.DEFAULT}
              />
              <Text className="flex-1 text-label text-danger dark:text-danger-dark">
                {errors.root.server.message}
              </Text>
            </View>
          ) : null}

          <Button
            title={isSubmitting ? 'Logging in…' : 'Log in'}
            icon="log-in"
            loading={isSubmitting}
            onPress={submit}
          />

          <Text className="text-center text-caption text-muted dark:text-muted-dark">
            Test account: emilys / emilyspass
          </Text>
        </View>

        {/* Switch to Register */}
        <View className="flex-row items-center justify-center">
          <Text className="text-body text-muted dark:text-muted-dark">
            New to Rasa?
          </Text>
          <Pressable
            onPress={() => navigation.navigate('Register')}
            disabled={isSubmitting}
            accessibilityRole="link"
            className="min-h-touch justify-center px-sm"
          >
            <Text className="text-body font-semibold text-primary dark:text-primary-dark">
              Create account
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
