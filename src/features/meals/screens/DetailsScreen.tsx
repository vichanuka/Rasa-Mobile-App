import { useCallback, useEffect, type ReactNode } from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { DetailsScreenProps } from '../../../navigation/types';
import { describeLoadError } from '../../../shared/api/errorMessages';
import {
  Button,
  EmptyState,
  ErrorState,
  Icon,
  LoadingState,
  type IconName,
} from '../../../shared/components';
import { spacing } from '../../../shared/theme/tokens';
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { MealImage } from '../components/MealImage';
import { ShareRecipeButton } from '../components/ShareRecipeButton';
import { toCookingSteps } from '../mealMappers';
import { useGetMealByIdQuery } from '../mealsApi';
import type { Meal } from '../types';

/**
 * Full recipe. Receives only `mealId` (never the whole object) and loads its
 * own data, as the brief requires.
 */
export function DetailsScreen({ navigation, route }: DetailsScreenProps) {
  const { mealId } = route.params;
  const {
    data: meal,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetMealByIdQuery(mealId);
  // Cooking mode is a root-level screen (above the tabs), and Details lives in
  // two stacks: useNavigation() (typed with the root routes) reaches it from both.
  const rootNavigation = useNavigation();

  // Top-right share button, shown once the recipe is known (not while
  // loading / on error / when not found).
  const renderShareButton = useCallback(
    () => (meal ? <ShareRecipeButton meal={meal} /> : null),
    [meal],
  );

  // Header shows the recipe name once it is known.
  useEffect(() => {
    navigation.setOptions({
      ...(meal ? { title: meal.name } : null),
      headerRight: renderShareButton,
    });
  }, [meal, navigation, renderShareButton]);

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

  return (
    <MealDetails
      meal={meal}
      onStartCooking={() =>
        rootNavigation.navigate('CookingMode', { mealId: meal.id })
      }
    />
  );
}

/* ------------------------------------------------------------------------ */

function MealDetails({
  meal,
  onStartCooking,
}: {
  meal: Meal;
  onStartCooking: () => void;
}) {
  const insets = useSafeAreaInsets();
  // Same steps as Cooking mode, so the numbering matches.
  const steps = toCookingSteps(meal.instructions);

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}
    >
      <MealImage
        uri={meal.thumbnail}
        size="large"
        accessibilityLabel={`Photo of ${meal.name}`}
        className="aspect-video max-h-[240px] w-full"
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
          <FavouriteButton
            meal={meal}
            category={meal.category}
            variant="large"
          />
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

        {/* Main action: step-by-step cooking (only if there are steps) */}
        {steps.length > 0 ? (
          <Button
            title="Start cooking"
            icon="play"
            onPress={onStartCooking}
            accessibilityLabel={`Start cooking ${meal.name}, step by step`}
          />
        ) : null}

        {/* External links */}
        {meal.youtubeUrl || meal.sourceUrl ? (
          <View className="gap-md">
            {meal.youtubeUrl ? (
              <Button
                title="Watch on YouTube"
                variant="secondary"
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
  const palette = useThemeColors();
  return (
    <View className="flex-row items-center gap-xs rounded-full bg-primary/10 px-md py-xs dark:bg-surface-dark">
      <Icon name={icon} size={14} color={palette.primary} />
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
