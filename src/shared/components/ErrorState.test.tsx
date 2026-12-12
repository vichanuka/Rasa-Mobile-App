import { render, screen, userEvent } from '@testing-library/react-native';

import { ErrorState } from './ErrorState';

describe('<ErrorState />', () => {
  it('shows the given title and message', async () => {
    await render(
      <ErrorState
        title="You’re offline"
        message="Connect to the internet and try again."
      />,
    );

    expect(screen.getByText('You’re offline')).toBeOnTheScreen();
    expect(
      screen.getByText('Connect to the internet and try again.'),
    ).toBeOnTheScreen();
  });

  it('falls back to a generic message', async () => {
    await render(<ErrorState />);

    expect(screen.getByText('Something went wrong')).toBeOnTheScreen();
  });

  it('calls onRetry when "Try again" is pressed', async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();
    await render(<ErrorState onRetry={onRetry} />);

    await user.press(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('has no retry button when there is nothing to retry', async () => {
    await render(<ErrorState title="Recipe not found" />);

    expect(
      screen.queryByRole('button', { name: 'Try again' }),
    ).not.toBeOnTheScreen();
  });
});
