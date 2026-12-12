import { fireEvent, render, screen } from '@testing-library/react-native';

import { Avatar } from './Avatar';

const label = "Emily Johnson's profile picture";

describe('<Avatar />', () => {
  it('shows the user silhouette when there is no photo', async () => {
    await render(<Avatar name="Emily Johnson" />);

    expect(screen.getByRole('image', { name: label })).toBeOnTheScreen();
    expect(screen.queryByTestId('avatar-photo')).not.toBeOnTheScreen();
  });

  it('falls back to the silhouette when the photo fails to load', async () => {
    await render(
      <Avatar name="Emily Johnson" imageUrl="https://example.com/e.png" />,
    );

    await fireEvent(screen.getByTestId('avatar-photo'), 'error');

    expect(screen.queryByTestId('avatar-photo')).not.toBeOnTheScreen();
    expect(screen.getByRole('image', { name: label })).toBeOnTheScreen();
  });
});
