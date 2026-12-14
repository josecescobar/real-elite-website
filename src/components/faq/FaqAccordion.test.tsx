import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FaqAccordion from './FaqAccordion';

// Headings mirror /faq, including the ones with spaces and "&" that used to
// end up inside the panel ids.
const SECTIONS = [
  {
    heading: 'Pricing & Timeline',
    items: [
      { question: 'How is pricing set?', answer: 'A written estimate.' },
      { question: 'How long does it take?', answer: 'It depends on scope.' },
    ],
  },
  {
    heading: 'Working With Us',
    items: [{ question: 'Who do I talk to?', answer: 'Our office.' }],
  },
];

describe('FaqAccordion', () => {
  it('gives every toggle a valid aria-controls that resolves to its panel', () => {
    const { container } = render(<FaqAccordion sections={SECTIONS} />);
    const toggles = container.querySelectorAll('button[aria-controls]');
    expect(toggles).toHaveLength(3);

    const ids = new Set<string>();
    for (const toggle of toggles) {
      const id = toggle.getAttribute('aria-controls')!;
      expect(id).toMatch(/^[\w-]+$/);
      expect(document.getElementById(id)).not.toBeNull();
      ids.add(id);
    }
    expect(ids.size).toBe(3);
  });

  it('opens the panel its toggle controls', async () => {
    render(<FaqAccordion sections={SECTIONS} />);
    const toggle = screen.getByRole('button', { name: /how long does it take/i });
    const panel = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    expect(panel).not.toBeVisible();

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(panel).toBeVisible();
    expect(panel).toHaveTextContent('It depends on scope.');
  });
});
