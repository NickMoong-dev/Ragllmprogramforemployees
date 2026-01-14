import { render, screen } from '@testing-library/react';
import FormLibrary from './FormLibrary';
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import * as matchers from '@testing-library/jest-dom/matchers';

// Extend vitest's expect with jest-dom matchers
expect.extend(matchers);

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

describe('FormLibrary', () => {
  it('renders without crashing and performance check', () => {
    const start = performance.now();

    // Render multiple times to amplify any allocation cost
    for (let i = 0; i < 50; i++) {
        const { unmount } = render(<FormLibrary />);
        unmount();
    }

    const end = performance.now();
    console.log(`50 renders took ${end - start}ms`);

    // Verify content is present
    render(<FormLibrary />);
    expect(screen.getByText('서식 찾기')).toBeInTheDocument();
    expect(screen.getByText('전체')).toBeInTheDocument();
  });
});
