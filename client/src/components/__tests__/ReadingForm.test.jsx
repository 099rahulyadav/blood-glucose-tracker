import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ReadingForm from '../ReadingForm.jsx';

function fillSlotAndValue(value = '120') {
  fireEvent.change(screen.getByLabelText(/time slot/i), { target: { value: 'After lunch' } });
  fireEvent.change(screen.getByLabelText(/glucose value/i), { target: { value } });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ReadingForm', () => {
  it('shows the required glucose value message', async () => {
    const user = userEvent.setup();
    render(<ReadingForm token="token" onSaved={vi.fn()} onCancel={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/time slot/i), { target: { value: 'After lunch' } });
    await user.click(screen.getByRole('button', { name: /add reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a glucose value.');
  });

  it('rejects values outside the whole-number glucose range', async () => {
    const user = userEvent.setup();
    render(<ReadingForm token="token" onSaved={vi.fn()} onCancel={vi.fn()} />);

    fillSlotAndValue('601');
    await user.click(screen.getByRole('button', { name: /add reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');
  });

  it('rejects future dates with the required message', async () => {
    const user = userEvent.setup();
    render(<ReadingForm token="token" onSaved={vi.fn()} onCancel={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2999-01-01' } });
    fillSlotAndValue();
    await user.click(screen.getByRole('button', { name: /add reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Date cannot be in the future.');
  });

  it('submits a valid reading as a number and notifies the parent', async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ reading: { id: 1 } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<ReadingForm token="token" onSaved={onSaved} onCancel={vi.fn()} />);
    fillSlotAndValue('132');
    await user.click(screen.getByRole('button', { name: /add reading/i }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    const [, options] = fetchMock.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body).value).toBe(132);
  });
});
