import { useEffect, type ReactNode } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { HomeStackScreenProps } from '../../../navigation/types';
import { describeLoadError } from '../../../shared/api/errorMessages';
import {
  Button,
  EmptyState,
  ErrorState,
  Icon,
  LoadingState,
  type IconName,
} from '../../../shared/components';
import { colors, spacing } from '../../../shared/theme/tokens';
import { thumbnailUrl, toInstructionSteps } from '../mealMappers';
import { useGetMealByIdQuery } from '../mealsApi';
import type { Meal } from '../types';

/**
 * Full recipe. Receives only `mealId` (never the whole object) and loads its
 * own data, as the brief requires.
 */
export function DetailsScreen({
  navigation,
  route,
}: HomeStackScreenProps<'Details'>) {
  const { mealId } = route.params;
  const {
    data: meal,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetMealByIdQuery(mealId);

  // Header shows the recipe name once it is known.
  useEffect(() => {
    if (meal) {
      navigation.setOptions({ title: meal.name });
    }
  }, [meal, navigation]);

  if (isLoading) {
    return <LoadingState message="Loading recipe…" />;
  }

  if (isError && !meal) {
    const { title, message } = describeLoadError(error, 'this recipe');
    return <ErrorState title={title} message={message} onRetry={refetch} />;
  }

  if (!meal) {
    // TheMealDB answers an unknown id with "no meal" rather than an error.
    return (
      <EmptyState
        icon="alert-triangle"
        title="Recipe not found"
        message="This recipe may have been removed."
        actionLabel="Go back"
        onAction={navigation.goBack}
      />
    );
  }

  return <MealDetails meal={meal} />;
}

/* ------------------------------------------------------------------------ */

function MealDetails({ meal }: { meal: Meal }) {
  const insets = useSafeAreaInsets();
  const steps = toInstructionSteps(meal.instructions);

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}
    >
      <Image
        source={{ uri: thumbnailUrl(meal.thumbnail, 'large') }}
        accessibilityIgnoresInvertColors
        accessibilityLabel={`Photo of ${meal.name}`}
        resizeMode="cover"
        className="aspect-[4/3] max-h-[420px] w-full bg-border dark:bg-border-dark"
      />

      {/* Readable line length on tablets: content is capped and centred */}
      <View className="w-full max-w-[720px] gap-xl self-center p-lg">
        {/* Title + favourite */}
        <View className="flex-row items-start gap-md">
          <Text
            accessibilityRole="header"
            className="flex-1 text-heading font-bold text-text dark:text-text-dark"
          >
            {meal.name}
          </Text>
          {/* Wired to favourites in Step 5.2 */}
          <Pressable
            onPress={() => undefined}
            accessibilityRole="button"
            accessibilityLabel="Add to favourites"
            className="min-h-touch min-w-touch items-center justify-center rounded-full border border-border bg-surface dark:border-border-dark dark:bg-surface-dark"
          >
            <Icon name="heart" size={24} color={colors.muted.DEFAULT} />
          </Pressable>
        </View>

        {/* Category / cuisine / tags */}
        <View className="flex-row flex-wrap gap-sm">
          {meal.category ? <InfoPill icon="tag" label={meal.category} /> : null}
          {meal.area ? <InfoPill icon="globe" label={meal.area} /> : null}
          {meal.tags.map(tag => (
            <InfoPill key={tag} icon="hash" label={tag} />
          ))}
        </View>

        {/* Ingredients */}
        <Section
          title="Ingredients"
          subtitle={`${meal.ingredients.length} items`}
        >
          <View className="overflow-hidden rounded-lg border border-border bg-surface dark:border-border-dark dark:bg-surface-dark">
            {meal.ingredients.map((ingredient, index) => (
              <View
                key={`${ingredient.name}-${index}`}
                className={`flex-row items-center gap-md px-lg py-md ${
                  index > 0
                    ? 'border-t border-border dark:border-border-dark'
                    : ''
                }`}
              >
                <View className="h-2 w-2 rounded-full bg-primary dark:bg-primary-dark" />
                <Text className="flex-1 text-body text-text dark:text-text-dark">
                  {ingredient.name}
                </Text>
                {ingredient.measure ? (
                  <Text className="text-label text-muted dark:text-muted-dark">
                    {ingredient.measure}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        </Section>

        {/* Method */}
        <Section title="Method" subtitle={`${steps.length} steps`}>
          {steps.length === 0 ? (
            <Text className="text-body text-muted dark:text-muted-dark">
              No instructions were provided for this recipe.
            </Text>
          ) : (
            <View className="gap-lg">
              {steps.map((step, index) => (
                <View key={index} className="flex-row gap-md">
                  <View className="h-8 w-8 items-center justify-center rounded-full bg-primary/15">
                    <Text className="text-label font-bold text-primary dark:text-primary-dark">
                      {index + 1}
                    </Text>
                  </View>
                  <Text className="flex-1 text-body text-text dark:text-text-dark">
                    {step}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </Section>

        {/* External links */}
        {meal.youtubeUrl || meal.sourceUrl ? (
          <View className="gap-md">
            {meal.youtubeUrl ? (
              <Button
                title="Watch on YouTube"
                icon="youtube"
                onPress={() => openLink(meal.youtubeUrl)}
              />
            ) : null}
            {meal.sourceUrl ? (
              <Button
                title="View original recipe"
                variant="secondary"
                icon="external-link"
                onPress={() => openLink(meal.sourceUrl)}
              />
            ) : null}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

async function openLink(url: string | null) {
  if (!url) {
    return;
  }
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Couldn’t open link', 'No app on this device can open it.');
  }
}

function InfoPill({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View className="flex-row items-center gap-xs rounded-full bg-surface px-md py-xs dark:bg-surface-dark">
      <Icon name={icon} size={14} color={colors.primary.DEFAULT} />
      <Text className="text-label text-text dark:text-text-dark">{label}</Text>
    </View>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-md">
      <View className="flex-row items-baseline justify-between">
        <Text
          accessibilityRole="header"
          className="text-title font-bold text-text dark:text-text-dark"
        >
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-caption text-muted dark:text-muted-dark">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}
