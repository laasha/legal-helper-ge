// FIX: Removed redundant jest-dom import, which is now handled globally in the test setup file.
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import { I18nProvider } from '../hooks/useI18n';
import { AuthProvider } from '../hooks/useAuth';
import * as Auth from '../hooks/useAuth';
import * as Firestore from '../services/firestoreService';

// A wrapper to provide all necessary contexts for the App
const renderApp = () => {
  return render(
    <I18nProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </I18nProvider>
  );
};

describe('App Safety Harness (Smoke Tests)', () => {
  
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();
  });
  
  it('should render the main landing page for a guest user without crashing', async () => {
    renderApp();
    expect(screen.getByText('Legal Helper')).toBeInTheDocument();
    expect(screen.getByText('GE')).toBeInTheDocument();
    await screen.findByText(/Your Reliable Legal Assistant/i);
    await screen.findByText(/Generate Document/i);
  });

  it('should allow a guest user to start the "Generate Document" flow', async () => {
    renderApp();
    const generateButton = await screen.findByText(/Generate Document/i);
    fireEvent.click(generateButton);

    // Wait for the document selector to appear
    await screen.findByText(/Choose a Document/i);
    expect(screen.getByText('Rental Lease Agreement')).toBeInTheDocument();
    
    // Click on a document type
    const rentalLeaseCard = screen.getByText('Rental Lease Agreement');
    fireEvent.click(rentalLeaseCard);

    // Wait for the mode selector to appear
    await screen.findByText(/Choose Your Method/i);
    expect(screen.getByText('Interactive Chat')).toBeInTheDocument();
    expect(screen.getByText('Standard Form')).toBeInTheDocument();
  });

  it('should allow a user to navigate to the "Analyze Document" feature', async () => {
    renderApp();
    const analyzeButton = await screen.findByText(/Analyze Document/i);
    fireEvent.click(analyzeButton);

    await screen.findByText(/Upload & Analyze Document/i);
    expect(screen.getByText(/Upload or drop a file/i)).toBeInTheDocument();
  });

  it('should allow a user to navigate to the "Legal Q&A" feature', async () => {
    renderApp();
    const qnaButton = await screen.findByText(/Legal Q&A/i);
    fireEvent.click(qnaButton);

    await screen.findByText(/Ask a Legal Question/i);
    expect(screen.getByPlaceholderText(/Ask a general legal question.../i)).toBeInTheDocument();
  });
  
  it('should display the workspace for an authenticated user', async () => {
    // Mock authenticated user
    vi.spyOn(Auth, 'useAuth').mockReturnValue({
        user: { uid: 'test-user', email: 'test@example.com' },
        loading: false,
        login: vi.fn(),
        signup: vi.fn(),
        logout: vi.fn(),
        loginWithGoogle: vi.fn(),
        loginWithFacebook: vi.fn(),
    });

    // Mock firestore data for the user
    vi.spyOn(Firestore, 'getProjects').mockResolvedValue([
      { id: 'proj-1', uid: 'test-user', name: 'My First Project', timestamp: Date.now() }
    ]);

    await act(async () => {
      renderApp();
    });

    // Wait for dashboard elements
    await screen.findByText('Projects');
    expect(screen.getByText('My First Project')).toBeInTheDocument();
    expect(screen.getByText('Create New Project')).toBeInTheDocument();
    // Header should show user-specific buttons
    expect(screen.getByTitle('History')).toBeInTheDocument();
    expect(screen.getByTitle('Profile & Contractors')).toBeInTheDocument();
    expect(screen.getByTitle('Logout')).toBeInTheDocument();
  });

  it('should open the FAQ modal when the FAQ button is clicked', async () => {
    renderApp();
    const faqButton = screen.getByTitle('Help');
    fireEvent.click(faqButton);

    await screen.findByText('Frequently Asked Questions');
    expect(screen.getByText('What is Legal Helper GE?')).toBeInTheDocument();
    expect(screen.getByText('Does this service replace a lawyer?')).toBeInTheDocument();
  });
});