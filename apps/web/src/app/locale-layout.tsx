import { Outlet, useParams } from '@tanstack/react-router';
import { Suspense, useEffect } from 'react';
import { LocaleProvider } from '@/components/locale-provider';
import { contentPageLinks } from '@/features/content/domain/page-slugs';
import { AppHeader } from '@/features/navigation/components/app-header';
import { AppSidebar } from '@/features/navigation/components/app-sidebar';
import { getDictionary, isLocale } from '@/i18n/dictionaries';
import { Link } from '@/libs/navigation';
import styles from './locale-layout.module.css';

export const LocaleLayout = () => {
  const { locale } = useParams({ strict: false });
  const valid = locale !== undefined && isLocale(locale);

  useEffect(() => {
    if (valid) document.documentElement.lang = locale;
  }, [valid, locale]);

  if (!valid) return null;
  const dictionary = getDictionary(locale);

  return (
    <LocaleProvider locale={locale} dictionary={dictionary}>
      <div data-app-chrome="header" className={styles.header}>
        <AppHeader />
      </div>
      <div data-content-region className={styles.div1}>
        <div data-app-chrome="sidebar" className={styles.div2}>
          <AppSidebar />
        </div>
        <div className={styles.div3}>
          {/* the document has one main landmark by design. */}
          <main id="main-content" tabIndex={-1} className={styles.main1}>
            <Suspense fallback={null}>
              <Outlet />
            </Suspense>
          </main>
          <footer data-app-chrome="footer" className={styles.footer1}>
            <div className={styles.div4}>
              <nav aria-label={locale === 'ja' ? 'サイト情報' : 'Site information'}>
                <ul className={styles.ul1}>
                  {contentPageLinks.map((link) => (
                    <li key={link.slug}>
                      <Link href={`/${locale}/${link.slug}/`} className={styles.link1}>
                        {dictionary.sitePages[link.key]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <p>
                {dictionary.appName} · {dictionary.footerNote}
              </p>
            </div>
          </footer>
        </div>
      </div>
    </LocaleProvider>
  );
};
