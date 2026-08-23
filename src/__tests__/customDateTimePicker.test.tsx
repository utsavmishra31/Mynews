import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CustomDateTimePicker from '@/components/common/CustomDateTimePicker';

describe('CustomDateTimePicker Component', () => {
  it('renders with placeholder and triggers popover open on click', () => {
    const handleChange = vi.fn();
    render(
      <CustomDateTimePicker
        value=""
        onChange={handleChange}
        placeholder="Choose schedule time"
      />
    );

    expect(screen.getByText('Choose schedule time')).toBeDefined();

    // Click to open popover
    fireEvent.click(screen.getByText('Choose schedule time'));

    // Check that calendar header with month & time controls exist
    expect(screen.getByText('Done')).toBeDefined();
    expect(screen.getByText('Set to Now')).toBeDefined();
    expect(screen.getByText('Su')).toBeDefined();
    expect(screen.getByText('Mo')).toBeDefined();
  });

  it('formats initial ISO datetime value properly', () => {
    const handleChange = vi.fn();
    render(
      <CustomDateTimePicker
        value="2026-08-25T14:30"
        onChange={handleChange}
      />
    );

    // Formatted display: "Aug 25, 2026 • 02:30 PM"
    expect(screen.getByText(/Aug 25, 2026/)).toBeDefined();
    expect(screen.getByText(/02:30 PM/)).toBeDefined();
  });

  it('allows selecting quick time presets without clock UI', () => {
    const handleChange = vi.fn();
    render(
      <CustomDateTimePicker
        value="2026-08-25T09:00"
        onChange={handleChange}
      />
    );

    // Open popover
    fireEvent.click(screen.getByText(/Aug 25, 2026/));

    // Preset button "06:00 PM"
    const preset6pm = screen.getByText('06:00 PM');
    expect(preset6pm).toBeDefined();
    fireEvent.click(preset6pm);

    expect(handleChange).toHaveBeenCalledWith(expect.stringContaining('18:00'));
  });

  it('clears date value when clear button is clicked', () => {
    const handleChange = vi.fn();
    const { container } = render(
      <CustomDateTimePicker
        value="2026-08-25T14:30"
        onChange={handleChange}
      />
    );

    const clearBtn = container.querySelector('button[title="Clear date"]');
    expect(clearBtn).toBeDefined();
    if (clearBtn) {
      fireEvent.click(clearBtn);
      expect(handleChange).toHaveBeenCalledWith('');
    }
  });
});
