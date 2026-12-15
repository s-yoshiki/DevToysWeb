import { useLocale } from '@/components/locale-provider';
import { ToolCard } from '@/components/tool-card';
import { relatedTools } from '@/features/seo/domain/static-body';
import type { ToolDefinition } from '@/libs/domain/catalog';
import styles from './related-tools.module.css';

/** Same-category tools under a workspace: helps people continue a task and gives crawlers internal links. */
export const RelatedTools = ({ tool }: { tool: ToolDefinition }) => {
  const { locale, dictionary } = useLocale();
  const related = relatedTools(tool);
  if (related.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="related-tools-heading">
      <h2 id="related-tools-heading" className={styles.heading}>
        {dictionary.relatedTools}
      </h2>
      <div className={styles.grid}>
        {related.map((item) => (
          <ToolCard key={item.slug} tool={item} locale={locale} />
        ))}
      </div>
    </section>
  );
};
