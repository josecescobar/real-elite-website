import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { getPostBySlug } from '@/lib/blog';
import { mdxComponents, MDX_OPTIONS } from './GuideTemplate';

vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));
vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));

async function renderGuideBody(source: string) {
  const element = await MDXRemote({ source, components: mdxComponents, options: MDX_OPTIONS });
  return render(element);
}

describe('guide body markdown', () => {
  it('renders a pipe table as a <table> inside a horizontal-scroll wrapper', async () => {
    const { container } = await renderGuideBody(
      ['| Material | Installed cost |', '| --- | --- |', '| Composite | $30–$55 |'].join('\n')
    );
    const tables = container.querySelectorAll('table');
    expect(tables).toHaveLength(1);
    expect(tables[0].parentElement).toHaveClass('overflow-x-auto');
    expect(container.querySelectorAll('th')).toHaveLength(2);
    expect(container.querySelector('td')).toHaveClass('px-3', 'py-2', 'border-steel-200');
    expect(container.textContent).not.toContain('|');
  });

  it('renders the live deck cost guide tables instead of raw pipe text', async () => {
    const post = getPostBySlug('deck-cost-per-square-foot-eastern-panhandle-2026');
    expect(post).not.toBeNull();
    const { container } = await renderGuideBody(post!.content);
    expect(container.querySelectorAll('table').length).toBeGreaterThan(0);
    for (const p of container.querySelectorAll('p')) {
      expect(p.textContent).not.toMatch(/^\s*\|.*\|\s*$/);
    }
  });

  it('keeps a single tilde literal (approximate prices are not strikethrough)', async () => {
    const { container } = await renderGuideBody('About ~$498/mo or ~$530/mo.');
    expect(container.querySelector('del')).toBeNull();
    expect(container.textContent).toContain('~$498/mo or ~$530/mo');
  });

  it('renders a task list as a bulletless list of hidden, untabbable checkboxes', async () => {
    const { container } = await renderGuideBody(['- [ ] Pull the permit', '- [ ] Book the inspection'].join('\n'));
    const list = container.querySelector('ul');
    expect(list).toHaveClass('contains-task-list', 'list-none!', 'pl-0!');
    const boxes = container.querySelectorAll('input[type="checkbox"]');
    expect(boxes).toHaveLength(2);
    for (const box of boxes) {
      expect(box).toHaveAttribute('aria-hidden', 'true');
      expect(box).toHaveAttribute('tabindex', '-1');
    }
    expect(container.textContent).toContain('Pull the permit');
  });

  it('leaves an ordinary bullet list unstyled by the task-list rule', async () => {
    const { container } = await renderGuideBody('- one\n- two');
    expect(container.querySelector('ul')).not.toHaveClass('list-none!');
  });
});
