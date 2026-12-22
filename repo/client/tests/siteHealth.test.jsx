// @vitest-environment jsdom
// The crash screen, the job application dialog, the skip link and the header menu buttons.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import axios from 'axios';
import App from '../src/App.jsx';
import { ErrorBoundary } from '../src/components/site/ErrorBoundary.jsx';
import { ApplyDialog } from '../src/components/site/ApplyDialog.jsx';
import { scrub } from '../src/lib/siteHealth.js';

vi.mock('axios', () => ({ default: { get: vi.fn(async () => ({ data: { data: [] } })), post: vi.fn(async () => ({ data: {} })) } }));
vi.mock('@vercel/analytics/react', () => ({ Analytics: () => null }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('crash screen', () => {
  const Broken = () => { throw new Error('boom'); };
  it('replaces a broken page, and clears when the address changes', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = render(<ErrorBoundary resetKey="/a"><Broken /></ErrorBoundary>);
    expect(screen.getByRole('alert').textContent).toMatch(/didn't load properly/);
    expect(screen.getByRole('button', { name: 'Reload the page' })).toBeTruthy();
    rerender(<ErrorBoundary resetKey="/b"><p>Fine</p></ErrorBoundary>);
    expect(screen.getByText('Fine')).toBeTruthy();
    quiet.mockRestore();
  });

  it('takes personal details out of a report', () => {
    expect(scrub('no user a.b@example.com at https://x.test/p?email=a@b.co +91 98765 43210')).toBe('no user [email] at https://x.test/p [number]');
  });
});

describe('job application', () => {
  const open = (props = {}) => render(
    <MemoryRouter><ApplyDialog job={{ title: 'AI Engineer', department: 'Engineering' }} onClose={() => {}} onDone={() => {}} {...props} /></MemoryRouter>
  );

  it('names every field, tells the browser how to fill it, and starts in the first', () => {
    open();
    expect(screen.getByLabelText('Full name').autocomplete).toBe('name');
    expect(screen.getByLabelText('Email').autocomplete).toBe('email');
    expect(screen.getByLabelText(/Phone/).autocomplete).toBe('tel');
    expect(document.activeElement).toBe(screen.getByLabelText('Full name'));
  });

  it('says what is wrong beside the field and goes to it, without sending', () => {
    open();
    fireEvent.change(screen.getByLabelText('Full name'), { target: { name: 'fullName', value: 'Asha Rao' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit application' }));
    const email = screen.getByLabelText('Email');
    expect(document.activeElement).toBe(email);
    expect(document.getElementById(email.getAttribute('aria-describedby')).textContent).toMatch(/email address like/);
    expect(axios.post).not.toHaveBeenCalled();
  });

  it('sends the application and confirms it; Escape closes', async () => {
    const onClose = vi.fn(), onDone = vi.fn();
    open({ onClose, onDone });
    fireEvent.change(screen.getByLabelText('Full name'), { target: { name: 'fullName', value: 'Asha Rao' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { name: 'email', value: 'asha@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit application' }));
    await waitFor(() => screen.getByText('Application received'));
    const sent = axios.post.mock.calls[0][1];
    expect([sent.get('fullName'), sent.get('email'), sent.get('role'), sent.get('website')]).toEqual(['Asha Rao', 'asha@example.com', 'AI Engineer', '']);
    fireEvent(document.querySelector('dialog'), new Event('cancel', { cancelable: true }));
    expect(onDone).toHaveBeenCalledWith('AI Engineer');
    expect(onClose).toHaveBeenCalled();
  });

  it('keeps the answers and says so when sending fails', async () => {
    axios.post.mockRejectedValueOnce(new Error('offline'));
    open();
    fireEvent.change(screen.getByLabelText('Full name'), { target: { name: 'fullName', value: 'Asha Rao' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { name: 'email', value: 'asha@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit application' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/was not sent/));
    expect(screen.getByLabelText('Full name').value).toBe('Asha Rao');
  });
});

describe('keyboard', () => {
  it('skips to the content, and menus open from their own button', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    render(<MemoryRouter><HelmetProvider><App /></HelmetProvider></MemoryRouter>);
    fireEvent.click(screen.getByRole('link', { name: 'Skip to content' }));
    expect(document.activeElement.id).toBe('main');
    const button = screen.getByRole('button', { name: 'Products menu' });
    fireEvent.focus(screen.getAllByRole('link', { name: 'Products' })[0]);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(button, { detail: 0 });
    expect(button.getAttribute('aria-expanded')).toBe('true');
    button.focus();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
});
