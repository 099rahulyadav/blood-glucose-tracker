import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import PasswordInput from '../PasswordInput.jsx';

describe('PasswordInput', () => {
  it('toggles password visibility with an accessible icon button', async () => {
    const user = userEvent.setup();
    render(
      <PasswordInput
        id="password"
        name="password"
        value="secret"
        onChange={() => {}}
        autoComplete="current-password"
      />,
    );

    const input = screen.getByDisplayValue('secret');
    expect(input).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(input).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(input).toHaveAttribute('type', 'password');
  });
});
