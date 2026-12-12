import { useEffect, useState, type ReactNode } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppSelector } from '../../../app/hooks';
import type { RootStackScreenProps } from '../../../navigation/types';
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
import { useThemeColors } from '../../../shared/theme/useThemeColors';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { selectIsFavourite } from '../../favourites/favouritesSlice';
import { useCookingProgress } from '../hooks/useCookingProgress';
import { toCookingSteps } from '../mealMappers';
import { useGetMealByIdQuery } from '../mealsApi';
import type { Meal } from '../types';

type Props = RootStackScreenProps<'CookingMode'>;

/**
 * Cooking mode: one instruction at a time, with progress and Previous/Next,
 * then a "Recipe completed" screen.
 *
 * Gets only `mealId` and reads the recipe through the same RTK Query endpoint
 * as Details. It was just loaded there, so this is served from the cache –
 * no new request, and it works offline.
 */
export function CookingModeScreen({ navigation, route }: Props) {
  const { mealId } = route.params;
  const {
    data: meal,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetMealByIdQuery(mealId);
  const insets = useSafeAreaInsets();

  const exit = navigation.goBack;

  let content;
  if (isLoading) {
    content = (
      <BelowStatusBar>
        <LoadingState message="Loading recipe…" />
      </BelowStatusBar>
    );
  } else if (isError && !meal) {
    const { title, message } = describeLoadError(error, 'this recipe');
    content = (
      <BelowStatusBar>
        <ErrorState title={title} message={message} onRetry={refetch} />
      </BelowStatusBar>
    );
  } else if (!meal) {
    content = (
      <BelowStatusBar>
        <EmptyState
          icon="alert-triangle"
          title="Recipe not found"
          message="This recipe may have been removed."
          actionLabel="Go back"
          onAction={exit}
        />
      </BelowStatusBar>
    );
  } else {
    content = <CookingSteps meal={meal} onExit={exit} />;
  }

  return (
    <View
      className="flex-1 bg-background dark:bg-background-dark"
      // Top inset: see BelowStatusBar (the orange header draws its own).
      style={{ paddingBottom: insets.bottom }}
    >
      {content}
    </View>
  );
}

/** Keeps screens without the orange header clear of the status bar. */
function BelowStatusBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1" style={{ paddingTop: insets.top }}>
      {children}
    </View>
  );
}

/* ------------------------------------------------------------------------ */

function CookingSteps({ meal, onExit }: { meal: Meal; onExit: () => void }) {
  const steps = toCookingSteps(meal.instructions);
  const cooking = useCookingProgress(steps.length);
  const { isFirst, isDone, previous } = cooking;

  // Android back button: go back one step first; leave only from step 1
  // (or from the completion screen).
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (isFirst || isDone) {
          return false; // let navigation close Cooking mode
        }
        previous();
        return true;
      },
    );
    return () => subscription.remove();
  }, [isFirst, isDone, previous]);

  if (steps.length === 0) {
    return (
      <BelowStatusBar>
        <EmptyState
          icon="file-text"
          title="No steps to follow"
          message="This recipe has no instructions."
          actionLabel="Back to recipe"
          onAction={onExit}
        />
      </BelowStatusBar>
    );
  }

  if (isDone) {
    return (
      <BelowStatusBar>
        <Completed meal={meal} onDone={onExit} onCookAgain={cooking.restart} />
      </BelowStatusBar>
    );
  }

  const percent = Math.round(cooking.progress * 100);
  const nextStep = cooking.isLast ? null : steps[cooking.index + 1];

  return (
    <View className="flex-1 bg-primary/5 dark:bg-background-dark">
      <CookingHeader
        mealName={meal.name}
        stepNumber={cooking.stepNumber}
        total={steps.length}
        percent={percent}
        onExit={onExit}
      />

      <ScrollView
        className="flex-1"
        contentContainerClassName="flex-grow justify-center p-lg"
      >
        <View className="w-full max-w-[640px] gap-lg self-center">
          {/* Current step */}
          <View
            testID="current-step"
            className="items-center gap-md rounded-lg border border-border bg-surface px-lg py-xl dark:border-border-dark dark:bg-surface-dark"
            style={styles.cardShadow}
          >
            <View className="items-center gap-xs">
              <View className="rounded-full bg-primary/10 px-md py-xs">
                <Text className="text-label font-semibold text-primary dark:text-primary-dark">
                  Step {String(cooking.stepNumber).padStart(2, '0')}
                </Text>
              </View>
              <Text className="text-caption text-muted dark:text-muted-dark">
                Current instruction
              </Text>
            </View>
            <Text
              // Screen readers read the new step out when it changes.
              accessibilityLiveRegion="polite"
              className="text-center text-title font-semibold text-text dark:text-text-dark"
            >
              {steps[cooking.index]}
            </Text>
          </View>

          <StepDots
            total={steps.length}
            current={cooking.index}
            onSelect={cooking.goTo}
          />

          <UpNext stepNumber={cooking.stepNumber + 1} text={nextStep} />
        </View>
      </ScrollView>

      {/* Previous / Next in one floating pill */}
      <View className="px-lg pb-md pt-sm">
        <View
          className="w-full max-w-[640px] flex-row gap-sm self-center rounded-full border border-border bg-surface p-xs dark:border-border-dark dark:bg-surface-dark"
          style={styles.cardShadow}
        >
          <PillButton
            title="Previous"
            icon="chevron-left"
            iconPosition="left"
            variant="secondary"
            onPress={previous}
            disabled={isFirst}
            accessibilityLabel="Previous step"
          />
          <PillButton
            title={cooking.isLast ? 'Finish' : 'Next step'}
            icon={cooking.isLast ? 'check' : 'chevron-right'}
            iconPosition="right"
            variant="primary"
            onPress={cooking.next}
          />
        </View>
      </View>
    </View>
  );
}

/** Orange header: recipe name, title, exit button and progress bar. */
function CookingHeader({
  mealName,
  stepNumber,
  total,
  percent,
  onExit,
}: {
  mealName: string;
  stepNumber: number;
  total: number;
  percent: number;
  onExit: () => void;
}) {
  const insets = useSafeAreaInsets();

  // White status bar icons on the orange header. Cooking mode is a
  // full-screen modal – nothing opens on top of it – so "while mounted" is the
  // same as "while focused".
  useEffect(() => {
    const entry = StatusBar.pushStackEntry({ barStyle: 'light-content' });
    return () => StatusBar.popStackEntry(entry);
  }, []);

  return (
    <View
      className="gap-lg rounded-b-lg bg-primary pb-lg"
      // Safe-area insets are only known at runtime, so they stay as a style.
      style={{
        paddingTop: insets.top + spacing.md,
        paddingLeft: insets.left + spacing.lg,
        paddingRight: insets.right + spacing.lg,
      }}
    >
      <View className="flex-row items-center gap-md">
        <View className="flex-1">
          <Text
            numberOfLines={1}
            className="text-caption font-semibold uppercase tracking-wider text-onPrimary/80"
          >
            {mealName}
          </Text>
          <Text
            accessibilityRole="header"
            className="text-heading font-bold text-onPrimary"
          >
            Cooking mode
          </Text>
        </View>
        <ExitButton onPress={onExit} />
      </View>

      <View className="gap-sm">
        <View className="flex-row items-baseline justify-between">
          <Text className="text-label font-semibold text-onPrimary">
            Step {stepNumber} of {total}
          </Text>
          <Text className="text-caption text-onPrimary/80">
            {percent}% done
          </Text>
        </View>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Recipe progress"
          accessibilityValue={{
            min: 0,
            max: total,
            now: stepNumber,
            text: `Step ${stepNumber} of ${total}`,
          }}
          className="h-2 overflow-hidden rounded-full bg-onPrimary/30"
        >
          <View
            className="h-full rounded-full bg-onPrimary"
            style={{ width: `${percent}%` }}
          />
        </View>
      </View>
    </View>
  );
}

/** Numbered circles, one per step: tap one to jump to it. */
function StepDots({
  total,
  current,
  onSelect,
}: {
  total: number;
  current: number;
  onSelect: (index: number) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="flex-grow justify-center"
    >
      {Array.from({ length: total }, (_, index) => {
        const isCurrent = index === current;
        const isDone = index < current;
        const circle = isCurrent
          ? 'bg-primary dark:bg-primary-dark'
          : isDone
          ? 'border border-primary/40 bg-primary/10'
          : 'border border-border bg-surface dark:border-border-dark dark:bg-surface-dark';
        const label = isCurrent
          ? 'text-onPrimary'
          : isDone
          ? 'text-primary dark:text-primary-dark'
          : 'text-muted dark:text-muted-dark';
        return (
          <Pressable
            key={index}
            onPress={() => onSelect(index)}
            accessibilityRole="button"
            accessibilityLabel={`Go to step ${index + 1}`}
            accessibilityState={{ selected: isCurrent }}
            className="min-h-touch min-w-touch items-center justify-center"
          >
            <View
              className={`h-9 w-9 items-center justify-center rounded-full ${circle}`}
            >
              <Text className={`text-label font-semibold ${label}`}>
                {index + 1}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Preview of the next step, or a "last step" hint. */
function UpNext({
  stepNumber,
  text,
}: {
  stepNumber: number;
  text: string | null;
}) {
  const palette = useThemeColors();
  return (
    <View className="items-center gap-xs rounded-lg border border-primary/20 bg-primary/10 px-lg py-md">
      <View className="flex-row items-center gap-xs">
        <Icon
          name={text ? 'arrow-right' : 'flag'}
          size={14}
          color={palette.primary}
        />
        <Text className="text-caption font-semibold uppercase tracking-wider text-primary dark:text-primary-dark">
          {text ? `Up next · Step ${stepNumber}` : 'Last step'}
        </Text>
      </View>
      <Text
        numberOfLines={2}
        className="text-center text-label text-muted dark:text-muted-dark"
      >
        {text ?? 'Tap Finish when you’re done.'}
      </Text>
    </View>
  );
}

/** Rounded button for the bottom pill (the shared Button is square-cornered). */
function PillButton({
  title,
  icon,
  iconPosition,
  variant,
  onPress,
  disabled = false,
  accessibilityLabel,
}: {
  title: string;
  icon: IconName;
  iconPosition: 'left' | 'right';
  variant: 'primary' | 'secondary';
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const palette = useThemeColors();
  const isPrimary = variant === 'primary';
  const color = isPrimary
    ? colors.onPrimary
    : disabled
    ? palette.muted
    : palette.primary;
  const iconElement = <Icon name={icon} size={18} color={color} />;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled }}
      className={`min-h-touch flex-1 flex-row items-center justify-center gap-xs rounded-full px-lg active:opacity-80 ${
        isPrimary ? 'bg-primary dark:bg-primary-dark' : 'bg-primary/5'
      } ${disabled ? 'opacity-50' : ''}`}
    >
      {iconPosition === 'left' ? iconElement : null}
      <Text
        className={`text-body font-semibold ${
          isPrimary
            ? 'text-onPrimary'
            : disabled
            ? 'text-muted dark:text-muted-dark'
            : 'text-primary dark:text-primary-dark'
        }`}
      >
        {title}
      </Text>
      {iconPosition === 'right' ? iconElement : null}
    </Pressable>
  );
}

function ExitButton({ onPress }: { onPress: () => void }) {
  const palette = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Exit cooking mode"
      hitSlop={4}
      className="min-h-touch min-w-touch items-center justify-center active:opacity-70"
    >
      {/* White circle on the orange header */}
      <View className="h-10 w-10 items-center justify-center rounded-full bg-onPrimary">
        <Icon name="x" size={20} color={palette.primary} />
      </View>
    </Pressable>
  );
}

function Completed({
  meal,
  onDone,
  onCookAgain,
}: {
  meal: Meal;
  onDone: () => void;
  onCookAgain: () => void;
}) {
  const palette = useThemeColors();
  const isFavourite = useAppSelector(state =>
    selectIsFavourite(state, meal.id),
  );
  // Offer "save" only if it wasn't saved when the screen opened, so the row
  // doesn't vanish the moment the user taps the heart.
  const [offerSave] = useState(!isFavourite);

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="flex-grow items-center justify-center gap-lg p-xl"
    >
      <View className="w-full max-w-[480px] items-center gap-lg">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-success/10">
          <Icon name="check-circle" size={48} color={palette.success} />
        </View>
        <Text
          accessibilityRole="header"
          className="text-center text-heading font-bold text-text dark:text-text-dark"
        >
          Recipe completed!
        </Text>
        <Text className="text-center text-body text-muted dark:text-muted-dark">
          Enjoy your {meal.name}.
        </Text>

        {offerSave ? (
          <View className="w-full flex-row items-center gap-md rounded-lg border border-border p-md dark:border-border-dark">
            <Text className="flex-1 text-body text-text dark:text-text-dark">
              Loved it? Save it to favourites.
            </Text>
            <FavouriteButton
              meal={meal}
              category={meal.category}
              variant="large"
            />
          </View>
        ) : null}

        <View className="w-full gap-md">
          <Button title="Done" icon="check" onPress={onDone} />
          <Button
            title="Cook again"
            icon="rotate-ccw"
            variant="secondary"
            onPress={onCookAgain}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Soft lift for the step card and the bottom pill (both platforms).
  cardShadow: { boxShadow: '0px 4px 12px rgba(43, 35, 33, 0.08)' },
});
