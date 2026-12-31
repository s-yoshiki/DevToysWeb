import { useLocale } from '@/components/locale-provider';
import { ToolCardGrid } from '@/components/tool-card-grid';
import { relatedTools } from '@/features/seo/domain/static-body';
import type { ToolDefinition } from '@/libs/domain/catalog';
import styles from './related-tools.module.css';

/** Tools from the same group: helps people continue a task and gives crawlers internal links. */
export const RelatedTools = ({ tool }: { tool: ToolDefinition }) => {
  const { locale, dictionary } = useLocale();
  const related = relatedTools(tool);
  if (related.length === 0) return null;

  return (
    <section
      className={styles.section}
      aria-labelledby="related-tools-heading"
      data-app-chrome="related"
    >
      <h2 id="related-tools-heading" className={styles.heading}>
        {dictionary.relatedTools}
      </h2>
      <ToolCardGrid tools={related} locale={locale} />
    </section>
  );
};
