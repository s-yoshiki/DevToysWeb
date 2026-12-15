'use client';

import { Braces, Languages, Menu, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { GithubIcon } from '@/components/icons/github-icon';
import { useLocale } from '@/components/locale-provider';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { categoryOrder as categories, type ToolDefinition, tools } from '@/libs/domain/catalog';
import { getToolPath, isSamePath } from '@/libs/domain/tool-path';
import { cn } from '@/libs/utils';
import { CommandPalette, useCommandPalette } from './command-palette';
import styles from './app-header.module.css';

/** Rendered after mount so the static export never ships a platform-specific hint. */
const useShortcutHint = () => {
  const [hint, setHint] = useState('');
  useEffect(() => {
    setHint(/mac|iphone|ipad/i.test(navigator.userAgent) ? '⌘K' : 'Ctrl K');
  }, []);
  return hint;
};

/**
 * Tool list for the mobile drawer. It mirrors the desktop sidebar's category
 * grouping — a flat list of every tool is unusable at this width — and closes
 * the drawer on selection so the destination is not left hidden behind it.
 */
const MobileNav = ({ onNavigate }: { onNavigate: () => void }) => {
  const { locale, dictionary } = useLocale();
  const pathname = usePathname();
  const isActive = (tool: ToolDefinition) => isSamePath(pathname, getToolPath(locale, tool));

  return (
    <nav className={styles.nav1} aria-label={dictionary.mainNavigation}>
      {categories.map((category) => (
        <section key={category}>
          <h3 className={styles.h31}>{dictionary.categories[category]}</h3>
          <ul>
            {tools
              .filter((tool) => tool.category === category)
              .map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={getToolPath(locale, tool)}
                    onClick={onNavigate}
                    aria-current={isActive(tool) ? 'page' : undefined}
                    className={cn(styles.link1, isActive(tool) ? styles.link2 : styles.link3)}
                  >
                    <span className={styles.span1} aria-hidden="true">
                      {tool.emoji}
                    </span>
                    <span className={styles.span2}>{tool.title[locale]}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </nav>
  );
};

export const AppHeader = () => {
  const { locale, dictionary } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const palette = useCommandPalette();
  const shortcutHint = useShortcutHint();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleLocale = () =>
    router.push(pathname.replace(`/${locale}`, locale === 'ja' ? '/en' : '/ja'));

  return (
    <header className={styles.header1}>
      {/*
       * First tabbable element on the page: lets keyboard users jump past the
       * sidebar's ~60 tool links straight to the tool they opened.
       */}
      <a href="#main-content" className={styles.a1}>
        {dictionary.skipToContent}
      </a>

      <div className={styles.div1}>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className={styles.button1}
                aria-label={dictionary.openMenu}
              />
            }
          >
            <Menu className={styles.menu1} />
          </SheetTrigger>
          <SheetContent side="left" className={styles.sheetContent1}>
            <SheetTitle className={styles.sheetTitle1}>
              <span className={styles.span3}>
                <Braces className={styles.braces1} />
              </span>
              {dictionary.appName}
            </SheetTitle>
            <MobileNav onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>

        <Link href={`/${locale}/`} className={styles.link4}>
          <span className={styles.span3}>
            <Braces className={styles.braces1} />
          </span>
          {dictionary.appName}
        </Link>

        {/* Collapses to an icon-only square below `sm`; a full search field plus
            the header actions does not fit on a 375px viewport. */}
        <button
          type="button"
          onClick={() => palette.setOpen(true)}
          aria-label={dictionary.search}
          className={styles.button2}
        >
          <Search className={styles.search1} aria-hidden="true" />
          <span className={styles.span4}>{dictionary.search}</span>
          {shortcutHint && <kbd className={styles.kbd1}>{shortcutHint}</kbd>}
        </button>
        <CommandPalette open={palette.open} onOpenChange={palette.setOpen} />

        <div className={styles.div2}>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLocale}
            aria-label={dictionary.switchLanguage}
          >
            <Languages className={styles.braces1} aria-hidden="true" />
            <span className={styles.span5} aria-hidden="true">
              {locale === 'ja' ? 'EN' : '日本語'}
            </span>
          </Button>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            render={
              <a
                href="https://github.com/s-yoshiki/DevToysWeb"
                target="_blank"
                rel="noreferrer"
                aria-label={dictionary.githubRepository}
              />
            }
          >
            <GithubIcon className={styles.braces1} />
          </Button>
        </div>
      </div>
    </header>
  );
};
