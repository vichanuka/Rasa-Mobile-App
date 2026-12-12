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
import {
  Button,
  FormErrorBanner,
  Logo,
  TextField,
} from '../../../shared/components';
import { spacing } from '../../../shared/theme/tokens';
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
      // so add padding on both platforms. No header here → no offset.
      behavior="padding"
      className="flex-1 bg-background dark:bg-background-dark"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerClassName="flex-grow justify-center gap-xl p-xl"
        // Safe-area insets are only known at runtime, so they stay as a style.
        contentContainerStyle={{
          paddingTop: insets.top + spacing.xl,
          paddingBottom: insets.bottom + spacing.xl,
        }}
      >
        {/* Brand */}
        <View className="items-center gap-sm">
          <Text
            accessibilityRole="header"
            className="text-center text-heading font-bold text-text dark:text-text-dark"
          >
            Let’s cook again!
          </Text>
          <Logo size={150} />
          <Text className="text-center text-body text-muted dark:text-muted-dark">
            Log in to discover and save recipes
          </Text>
        </View>

        {/* Form – capped width so it doesn't stretch across a tablet */}
        <View className="w-full max-w-[480px] gap-lg self-center">
          <Controller
            control={control}
            name="username"
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                label="Username"
                icon="user"
                placeholder="e.g. chanukadilshan"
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

          <FormErrorBanner message={errors.root?.server?.message} />

          <Button
            title={isSubmitting ? 'Logging in…' : 'Log in'}
            icon="log-in"
            loading={isSubmitting}
            onPress={submit}
          />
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
