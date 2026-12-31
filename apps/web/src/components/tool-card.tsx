import type { Locale } from '@/i18n/dictionaries';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { getToolPath } from '@/libs/domain/tool-path';
import { Link } from '@/libs/navigation';
import styles from './tool-card.module.css';

/** A tool with its description, for pages where the reader is still choosing. */
export const ToolCard = ({
  tool,
  locale,
  heading: Heading = 'h3',
}: {
  tool: ToolDefinition;
  locale: Locale;
  heading?: 'h2' | 'h3';
}) => {
  const Icon = tool.icon;
  return (
    <Link href={getToolPath(locale, tool)} className={styles.card}>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.text}>
        <Heading className={styles.title}>{tool.title[locale]}</Heading>
        <span className={styles.description}>{tool.description[locale]}</span>
      </span>
    </Link>
  );
};
