import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProgressNumberInput } from './ProgressNumberInput';

afterEach(cleanup);

describe('progress number entry', () => {
  it('allows clearing zero and replacing it with 21', () => {
    const onChange = vi.fn();
    render(<ProgressNumberInput aria-label="Current page" value={0} onChange={onChange} />);
    const input = screen.getByRole('spinbutton', { name: 'Current page' });

    fireEvent.change(input, { target: { value: '' } });
    expect(input).toHaveValue(null);
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '2' } });
    fireEvent.change(input, { target: { value: '21' } });
    expect(input).toHaveValue(21);
    expect(onChange).toHaveBeenLastCalledWith(21);
  });

  it('restores the minimum when an empty field loses focus', () => {
    const onChange = vi.fn();
    render(<ProgressNumberInput aria-label="Current page" value={5} onChange={onChange} />);
    const input = screen.getByRole('spinbutton', { name: 'Current page' });

    fireEvent.change(input, { target: { value: '' } });
    fireEvent.blur(input);
    expect(input).toHaveValue(0);
    expect(onChange).toHaveBeenCalledWith(0);
  });
});
