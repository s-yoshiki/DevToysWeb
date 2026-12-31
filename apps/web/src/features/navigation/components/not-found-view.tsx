import { ArrowLeft, Braces, Compass, Home } from 'lucide-react';
import { Link } from '@/libs/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { contentPageLinks } from '@/features/content/domain/page-slugs';
import { getDictionary, isLocale, type Locale } from '@/i18n/dictionaries';
import { findTool } from '@/libs/domain/catalog';
import { getToolPath } from '@/libs/domain/tool-path';
import styles from './not-found-view.module.css';

const suggestions = ['json-format', 'base64', 'unit-convert', 'timer', 'qr-code', 'text-diff'];

/**
 * Rendered by the static `404.html`, which CloudFront serves for any unmatched
 * path — so the locale cannot come from a route param and is read from the URL
 * after mount instead. Japanese is the default, matching `/`.
 */
const useUrlLocale = (): Locale => {
  const [locale, setLocale] = useState<Locale>('ja');

  useEffect(() => {
    const segment = window.location.pathname.split('/').filter(Boolean)[0] ?? '';
    if (isLocale(segment)) setLocale(segment);
  }, []);

  return locale;
};

export const NotFoundView = () => {
  const locale = useUrlLocale();
  const dictionary = getDictionary(locale);
  const tools = suggestions.map(findTool).filter((tool) => tool !== undefined);

  return (
    <div className={styles.div1}>
      <header className={styles.header1}>
        <div className={styles.div2}>
          <Link href={`/${locale}/`} className={styles.link1}>
            <span className={styles.span1}>
              <Braces className={styles.braces1} />
            </span>
            {dictionary.appName}
          </Link>
        </div>
      </header>

      <main className={styles.main1}>
        <div className={styles.div3}>
          <p aria-hidden="true" className={styles.p1}>
            404
          </p>
          <div className={styles.div4}>
            <h1 className={styles.h11}>{dictionary.notFoundTitle}</h1>
            <p className={styles.p2}>{dictionary.notFoundDescription}</p>
            <div className={styles.div5}>
              <Button
                nativeButton={false}
                render={<Link href={`/${locale}/`} />}
                className={styles.button1}
              >
                <Home className={styles.braces1} />
                {dictionary.backToHome}
              </Button>
              <Button
                variant="outline"
                onClick={() => window.history.back()}
                className={styles.button1}
              >
                <ArrowLeft className={styles.braces1} />
                {dictionary.goBack}
              </Button>
            </div>
          </div>
        </div>

        <section className={styles.section1}>
          <h2 className={styles.h21}>
            <Compass className={styles.compass1} />
            {dictionary.popularDestinations}
          </h2>
          <ul className={styles.ul1}>
            {tools.map((tool) => (
              <li key={tool.slug}>
                <Link href={getToolPath(locale, tool)} className={styles.link2}>
                  <span className={styles.span2} aria-hidden="true">
                    <tool.icon className={styles.braces1} />
                  </span>
                  <span className={styles.div4}>
                    <span className={styles.span3}>{tool.title[locale]}</span>
                    <span className={styles.span4}>{tool.description[locale]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={styles.footer1}>
        <nav aria-label={locale === 'ja' ? 'サイト情報' : 'Site information'}>
          <ul className={styles.ul2}>
            {contentPageLinks.map((link) => (
              <li key={link.slug}>
                <Link href={`/${locale}/${link.slug}/`} className={styles.link3}>
                  {dictionary.sitePages[link.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className={styles.p3}>
          {dictionary.appName} · {dictionary.footerNote}
        </p>
      </footer>
    </div>
  );
};
