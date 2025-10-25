import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Dashboard from '../Dashboard';

describe('Dashboard', () => {
  it('renders KPIs', () => {
    render(<Dashboard />);
    expect(screen.getByText(/Meetings held/i)).toBeInTheDocument();
    expect(screen.getByText(/Decisions executed/i)).toBeInTheDocument();
  });
});