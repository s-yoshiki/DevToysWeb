import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LocaleProvider } from '@/components/locale-provider';
import { contentPageLinks } from '@/features/content/domain/page-slugs';
import { AppHeader } from '@/features/navigation/components/app-header';
import { AppSidebar } from '@/features/navigation/components/app-sidebar';
import { getDictionary, isLocale, locales } from '@/i18n/dictionaries';
import styles from './layout.module.css';

export const generateStaticParams = () => locales.map((locale) => ({ locale }));
const LocaleLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  return (
    <LocaleProvider locale={locale} dictionary={dictionary}>
      <div data-app-chrome="header">
        <AppHeader />
      </div>
      <div data-content-region className={styles.div1}>
        <div data-app-chrome="sidebar" className={styles.div2}>
          <AppSidebar />
        </div>
        <div className={styles.div3}>
          {/* the document has one main landmark by design. */}
          <main id="main-content" tabIndex={-1} className={styles.main1}>
            {children}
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

export default LocaleLayout;
