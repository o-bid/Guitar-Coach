import { useEffect, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';

export function currentRoute(): string {
  const hash = window.location.hash.replace(/^#/, '');
  return hash === '' ? '/' : hash;
}

export function navigate(to: string): void {
  window.location.hash = to.startsWith('#') ? to : `#${to}`;
}

export function useRoute(): string {
  const [route, setRoute] = useState<string>(() => currentRoute());
  useEffect(() => {
    const onHashChange = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  return route;
}

export type LinkProps = {
  to: string;
  children: ReactNode;
  className?: string;
  title?: string;
  ariaCurrent?: 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false';
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

export function Link({ to, children, className, title, ariaCurrent, onClick }: LinkProps) {
  return (
    <a
      href={to.startsWith('#') ? to : `#${to}`}
      className={className}
      title={title}
      aria-current={ariaCurrent}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
