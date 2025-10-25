import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AppLayout from '../../layouts/AppLayout';
import '../../i18n';

describe('AppLayout i18n toggle', () => {
  it('toggles language and updates dir and nav labels', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <AppLayout>
          <div>child</div>
        </AppLayout>
      </MemoryRouter>
    );

    // Initial language should be fr (fallback)
    expect(document.documentElement.lang).toBe('fr');
    expect(document.documentElement.dir).toBe('ltr');
    expect(screen.getByText('Tableau de bord')).toBeInTheDocument();

    const toggleBtn = screen.getByRole('button', { name: /Langue|اللغة/i });
    await user.click(toggleBtn);

    // After toggle, language should be ar and dir rtl
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');

    // Nav label updates to Arabic
    expect(screen.getByText('لوحة القيادة')).toBeInTheDocument();
  });
});