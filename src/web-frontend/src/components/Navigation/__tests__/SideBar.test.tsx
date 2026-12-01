import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { Sidebar } from '../SideBar';

const mockNavigate = vi.fn();
const mockLogout = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => ({
  ...await importOriginal<typeof import('react-router-dom')>(),
  useNavigate: () => mockNavigate,
}));

vi.mock('../../../context/useAuth', () => ({
  useAuth: () => ({
    logout: mockLogout,
  }),
}));

vi.mock('../functions/getUserProfile', () => ({
  getUserProfile: vi.fn(),
}));

vi.mock('../../Buttons/ProfileButton', () => ({
  ProfileButton: () => <div data-testid="profile-button" />,
}));

describe('Sidebar', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    mockLogout.mockReset();
    mockLogout.mockResolvedValue(undefined);
  });

  it('logs out and navigates home when logout is clicked', async () => {
    render(<MemoryRouter><Sidebar /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: /log out/i }));

    expect(mockLogout).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true });
  });


  it('opens with a button, marks the current page, and returns focus on Escape', () => {
    render(<MemoryRouter initialEntries={['/livefootball/matches']}><Sidebar /></MemoryRouter>);
    const toggle = screen.getByRole('button', { name: 'Open navigation' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const football = screen.getByRole('link', { name: 'Live Football' });
    expect(football).toHaveAttribute('aria-current', 'page');

    football.focus();
    fireEvent.keyDown(football, { key: 'Escape' });
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
