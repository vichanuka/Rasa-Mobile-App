import type { SerializedError } from '@reduxjs/toolkit';
import { skipToken, type FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppDispatch } from '../../../app/hooks';
import type { SurpriseStackScreenProps } from '../../../navigation/types';
import { describeLoadError } from '../../../shared/api/errorMessages';
import { Button, Icon, type IconName } from '../../../shared/components';
import { spacing } from '../../../shared/theme/tokens';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { isNetworkFailure } from '../../offline/cachedBaseQuery';
import { MealImage } from '../components/MealImage';
import { toCookingSteps } from '../mealMappers';
import {
  mealsApi,
  useGetRandomMealQuery,
  type RandomMeal,
  type RandomMealRequest,
} from '../mealsApi';

type Props = SurpriseStackScreenProps<'SurpriseHome'>;

/**
 * "Surprise me": one tap → a random recipe.
 *
 * Nothing is downloaded until the first tap. Each tap is a new request
 * (a new `tap` number); the current recipe stays on screen while the next one
 * loads. Offline, the recipe comes from the ones saved on this phone (see
 * getRandomMeal in mealsApi.ts).
 */
export function SurpriseScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const [request, setRequest] = useState<RandomMealRequest | null>(null);
  const { data, isFetching, isError, error } = useGetRandomMealQuery(
    request ?? skipToken,
  );
  // `data` = the last recipe shown, kept while the next one loads.
  const current = isError ? undefined : data;

  const surprise = () =>
    setRequest(previous => ({
      tap: (previous?.tap ?? 0) + 1,
      excludeId: data?.meal.id,
    }));

  const viewRecipe = (result: RandomMeal) => {
    // Details then shows it at once, with no second request.
    dispatch(
      mealsApi.util.upsertQueryData('getMealById', result.meal.id, result.meal),
    );
    // Only the id goes to Details (brief requirement).
    navigation.navigate('Details', { mealId: result.meal.id });
  };

  let content;
  if (isError && !isFetching) {
    content = <SurpriseError error={error} />;
  } else if (current) {
    content = <SurpriseCard result={current} />;
  } else if (isFetching) {
    content = <FindingCard />;
  } else {
    content = <StartCard />;
  }

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerStyle={{
        paddingTop: insets.top + spacing.lg,
        paddingBottom: spacing.xl,
        paddingLeft: insets.left + spacing.lg,
        paddingRight: insets.right + spacing.lg,
      }}
    >
      <View className="w-full max-w-[640px] gap-lg self-center">
        <View className="gap-xs">
          <Text
            accessibilityRole="header"
            className="text-heading font-bold text-text dark:text-text-dark"
          >
            Feeling hungry?
          </Text>
          <Text className="text-body text-muted dark:text-muted-dark">
            Let Rasa choose something delicious for you.
          </Text>
        </View>

        {content}

        <View className="gap-md">
          {current ? (
            <>
              <Button
                title="View recipe"
                icon="book-open"
                onPress={() => viewRecipe(current)}
                accessibilityLabel={`View recipe for ${current.meal.name}`}
              />
              <Button
                title={isFetching ? 'Finding a recipe…' : 'Surprise me again'}
                icon="shuffle"
                variant="secondary"
                onPress={surprise}
                loading={isFetching}
              />
            </>
          ) : (
            <Button
              title={
                isFetching
                  ? 'Finding a recipe…'
                  : isError
                  ? 'Try again'
                  : 'Surprise me!'
              }
              icon={isError ? 'refresh-cw' : 'shuffle'}
              onPress={surprise}
              loading={isFetching}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
}

/* ------------------------------------------------------------------------ */

/** Before the first tap: an invitation, no download yet. */
function StartCard() {
  const palette = useThemeColors();
  return (
    <View className="items-center gap-md rounded-lg border border-border bg-primary/5 px-lg py-xxl dark:border-border-dark dark:bg-surface-dark">
      <View className="h-24 w-24 items-center justify-center rounded-full bg-primary/10">
        <Icon name="shuffle" size={44} color={palette.primary} />
      </View>
      <Text className="text-center text-body text-muted dark:text-muted-dark">
        Tap the button and we’ll pick a recipe for you – from any category,
        anywhere in the world.
      </Text>
    </View>
  );
}

/** First request in progress (later ones keep the current recipe visible). */
function FindingCard() {
  const palette = useThemeColors();
  return (
    <View className="aspect-[4/3] max-h-[320px] w-full items-center justify-center gap-md rounded-lg border border-border bg-primary/5 dark:border-border-dark dark:bg-surface-dark">
      <ActivityIndicator color={palette.primary} size="large" />
      <Text className="text-body text-muted dark:text-muted-dark">
        Finding something tasty…
      </Text>
    </View>
  );
}

function SurpriseCard({ result }: { result: RandomMeal }) {
  const palette = useThemeColors();
  const { meal, fromSaved } = result;
  const stepCount = toCookingSteps(meal.instructions).length;

  return (
    <View className="overflow-hidden rounded-lg border border-border bg-surface dark:border-border-dark dark:bg-surface-dark">
      <View>
        <MealImage
          uri={meal.thumbnail}
          size="large"
          accessibilityLabel={`Photo of ${meal.name}`}
          className="aspect-[4/3] max-h-[320px] w-full"
        />
        <View className="absolute right-sm top-sm">
          <FavouriteButton meal={meal} category={meal.category} />
        </View>
      </View>

      <View className="gap-md p-lg">
        <Text
          accessibilityRole="header"
          className="text-title font-bold text-text dark:text-text-dark"
        >
          {meal.name}
        </Text>

        {meal.category || meal.area ? (
          <View className="flex-row flex-wrap gap-sm">
            {meal.category ? <Pill icon="tag" label={meal.category} /> : null}
            {meal.area ? <Pill icon="globe" label={meal.area} /> : null}
          </View>
        ) : null}

        <Text className="text-label text-muted dark:text-muted-dark">
          {countLabel(meal.ingredients.length, 'ingredient')} ·{' '}
          {countLabel(stepCount, 'step')}
        </Text>

        {fromSaved ? (
          <View className="flex-row items-center gap-sm rounded-md bg-primary/5 p-sm">
            <Icon name="wifi-off" size={16} color={palette.muted} />
            <Text className="flex-1 text-caption text-muted dark:text-muted-dark">
              You’re offline – picked from recipes saved on this phone.
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function SurpriseError({
  error,
}: {
  error: FetchBaseQueryError | SerializedError | undefined;
}) {
  const palette = useThemeColors();
  // No connection and no saved recipes → a friendly offline message.
  const offline =
    error !== undefined && 'status' in error && isNetworkFailure(error);

  const { title, message } = offline
    ? {
        title: 'You’re offline',
        message:
          'Open a few recipes while you’re online, and Surprise me can pick from them offline.',
      }
    : describeLoadError(error, 'a recipe');

  return (
    <View className="items-center gap-md rounded-lg border border-border px-lg py-xl dark:border-border-dark">
      <Icon
        name={offline ? 'wifi-off' : 'alert-triangle'}
        size={40}
        color={palette.muted}
      />
      <Text className="text-center text-title font-semibold text-text dark:text-text-dark">
        {title}
      </Text>
      <Text className="text-center text-body text-muted dark:text-muted-dark">
        {message}
      </Text>
    </View>
  );
}

function Pill({ icon, label }: { icon: IconName; label: string }) {
  const palette = useThemeColors();
  return (
    <View className="flex-row items-center gap-xs rounded-full bg-primary/10 px-md py-xs">
      <Icon name={icon} size={14} color={palette.primary} />
      <Text className="text-label text-text dark:text-text-dark">{label}</Text>
    </View>
  );
}

/** "1 step", "6 steps". */
const countLabel = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? '' : 's'}`;
