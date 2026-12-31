import type { Locale } from '@/i18n/dictionaries';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { ToolCard } from './tool-card';
import styles from './tool-card.module.css';

export const ToolCardGrid = ({
  tools,
  locale,
  heading,
}: {
  tools: ToolDefinition[];
  locale: Locale;
  heading?: 'h2' | 'h3';
}) => (
  <div className={styles.grid}>
    {tools.map((tool) => (
      <ToolCard key={tool.slug} tool={tool} locale={locale} heading={heading} />
    ))}
  </div>
);
