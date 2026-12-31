import { ArrowUpRight, Braces, ChevronRight } from 'lucide-react';
import { Link } from '@/libs/navigation';
import { getDictionary, type Locale } from '@/i18n/dictionaries';
import { type ContentPageSlug, contentPageLinks } from '../domain/page-slugs';
import styles from './content-page.module.css';

export const ContentPage = ({ locale, slug }: { locale: Locale; slug: ContentPageSlug }) => {
  const dictionary = getDictionary(locale);
  const page = dictionary.contentPages[slug];

  return (
    <div className={styles.div1}>
      <nav aria-label={locale === 'ja' ? 'パンくずリスト' : 'Breadcrumb'}>
        <ol className={styles.ol1}>
          <li>
            <Link href={`/${locale}/`} className={styles.link1}>
              {dictionary.appName}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className={styles.chevronRight1} />
          </li>
          <li aria-current="page" className={styles.li1}>
            {page.title}
          </li>
        </ol>
      </nav>

      <header className={styles.header1}>
        <p className={styles.p1}>{page.eyebrow}</p>
        <h1 className={styles.h11}>{page.title}</h1>
        <p className={styles.p2}>{page.description}</p>
        {'action' in page && page.action && (
          <a href={page.action.href} target="_blank" rel="noreferrer" className={styles.a1}>
            {page.action.label}
            <ArrowUpRight className={styles.arrowUpRight1} aria-hidden="true" />
          </a>
        )}
      </header>

      <div className={styles.div2}>
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className={styles.h21}>{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className={styles.p3}>
                {paragraph}
              </p>
            ))}
            {'items' in section && section.items && (
              <ul className={styles.ul1}>
                {section.items.map((item) => (
                  <li key={item} className={styles.li2}>
                    <span className={styles.span1} aria-hidden="true">
                      •
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <nav className={styles.nav1} aria-label={locale === 'ja' ? '関連ページ' : 'Related pages'}>
        <p className={styles.p4}>{locale === 'ja' ? '関連ページ' : 'More from DevToysWeb'}</p>
        <ul className={styles.ul2}>
          {contentPageLinks.map((link) => (
            <li key={link.slug}>
              <Link
                href={`/${locale}/${link.slug}/`}
                aria-current={link.slug === slug ? 'page' : undefined}
                className={styles.link2}
              >
                <Braces className={styles.braces1} aria-hidden="true" />
                <span className={styles.span2}>{dictionary.sitePages[link.key]}</span>
                <ChevronRight className={styles.chevronRight2} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};
