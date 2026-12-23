import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import Navigation from '../layout/Navigation';

describe('Navigation', () => {
  it('reveals the destinations and closes after navigation', () => {
    render(<Navigation />);
    const trigger = screen.getByRole('button', { name: 'Open menu' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'projects' })).toBeNull();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/SobralCybersec');
    fireEvent.click(screen.getByRole('link', { name: 'projects' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('marks the parent destination and restores focus on Escape', () => {
    const routing = jest.requireMock('@/i18n/config/routing') as { usePathname: jest.Mock };
    jest.spyOn(routing, 'usePathname').mockReturnValue('/projects/detail');
    render(<Navigation />);
    const trigger = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.click(trigger);

    const active = screen.getByRole('link', { name: 'projects' });
    expect(active).toHaveAttribute('aria-current', 'page');
    active.focus();
    fireEvent.keyDown(active, { key: 'Escape' });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
