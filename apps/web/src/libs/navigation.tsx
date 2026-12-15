import { useRouter as useTanStackRouter, useRouterState } from '@tanstack/react-router';
import type { AnchorHTMLAttributes, MouseEvent, Ref } from 'react';

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
};

/**
 * Anchor that navigates through the client router. It keeps a plain `href`, so
 * crawlers, middle-click and "open in new tab" behave like any other link.
 */
export const Link = ({ href, onClick, target, ref, ...rest }: LinkProps) => {
  const router = useTanStackRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (event.defaultPrevented || event.button !== 0 || modified) return;
    if (target && target !== '_self') return;
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return;
    event.preventDefault();
    router.history.push(href);
  };

  return <a ref={ref} href={href} target={target} onClick={handleClick} {...rest} />;
};

export const usePathname = () => useRouterState({ select: (state) => state.location.pathname });

export const useRouter = () => {
  const router = useTanStackRouter();
  return { push: (href: string) => router.history.push(href) };
};
