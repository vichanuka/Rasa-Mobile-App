import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AuthStackScreenProps } from '../../../navigation/types';
import { Button, FormErrorBanner } from '../../../shared/components';
import { spacing } from '../../../shared/theme/tokens';
import { useRegisterMutation } from '../authApi';
import { getRegisterErrorMessage } from '../authErrors';
import { FormTextField } from '../components/FormTextField';
import { registerSchema, type RegisterFormValues } from '../schemas';

const EMPTY_FORM: RegisterFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
};

/**
 * Sign-up form. Registration is simulated with DummyJSON (allowed by the brief):
 * the request succeeds, then the user is sent back to Login.
 */
export function RegisterScreen({
  navigation,
}: AuthStackScreenProps<'Register'>) {
  const insets = useSafeAreaInsets();
  const [register] = useRegisterMutation();

  const {
    control,
    handleSubmit,
    setFocus,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: EMPTY_FORM,
    mode: 'onTouched',
  });

  // confirmPassword is only for the form; it is not sent to the server.
  const onSubmit = async ({
    confirmPassword: _confirmPassword,
    ...newUser
  }: RegisterFormValues) => {
    const result = await register(newUser);

    if ('error' in result) {
      setError('root.server', {
        message: getRegisterErrorMessage(result.error),
      });
      return;
    }

    Alert.alert(
      'Account created',
      `Welcome to Rasa, ${newUser.firstName}!\n\n` +
        'Note: Rasa uses the DummyJSON demo API, which does not keep new ' +
        'accounts. To log in, use the test account emilys / emilyspass.',
      [
        {
          text: 'Go to login',
          // Back to the existing Login screen (not a new one), with the username filled in.
          onPress: () =>
            navigation.popTo('Login', {
              prefillUsername: result.data.username,
            }),
        },
      ],
      { cancelable: false },
    );
  };

  const submit = handleSubmit(onSubmit);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      className="flex-1 bg-background dark:bg-background-dark"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-lg p-xl"
        // The stack header already covers the top inset.
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}
      >
        <Text className="text-body text-muted dark:text-muted-dark">
          Create an account to save your favourite recipes.
        </Text>

        <View className="flex-row gap-md">
          <View className="flex-1">
            <FormTextField
              control={control}
              name="firstName"
              label="First name"
              placeholder="Chanuka"
              autoCapitalize="words"
              autoComplete="given-name"
              textContentType="givenName"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('lastName')}
              editable={!isSubmitting}
            />
          </View>
          <View className="flex-1">
            <FormTextField
              control={control}
              name="lastName"
              label="Last name"
              placeholder="Dilshan"
              autoCapitalize="words"
              autoComplete="family-name"
              textContentType="familyName"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => setFocus('email')}
              editable={!isSubmitting}
            />
          </View>
        </View>

        <FormTextField
          control={control}
          name="email"
          label="Email"
          icon="mail"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => setFocus('username')}
          editable={!isSubmitting}
        />

        <FormTextField
          control={control}
          name="username"
          label="Username"
          icon="user"
          placeholder="3–20 letters, numbers, . or _"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username-new"
          textContentType="username"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => setFocus('password')}
          editable={!isSubmitting}
        />

        <FormTextField
          control={control}
          name="password"
          label="Password"
          icon="lock"
          placeholder="At least 8 characters, with a number"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => setFocus('confirmPassword')}
          editable={!isSubmitting}
        />

        <FormTextField
          control={control}
          name="confirmPassword"
          label="Confirm password"
          icon="lock"
          placeholder="Type your password again"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={() => submit()}
          editable={!isSubmitting}
        />

        <FormErrorBanner message={errors.root?.server?.message} />

        <Button
          title={isSubmitting ? 'Creating account…' : 'Create account'}
          icon="user-plus"
          loading={isSubmitting}
          onPress={submit}
        />

        <Text className="text-center text-caption text-muted dark:text-muted-dark">
          Demo API: new accounts aren’t stored. Log in with emilys / emilyspass.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
