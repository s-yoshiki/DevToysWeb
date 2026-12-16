import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/libs/navigation';
import type { Locale } from '@/i18n/dictionaries';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { getToolPath } from '@/libs/domain/tool-path';
import styles from './tool-card.module.css';

export const ToolCard = ({ tool, locale }: { tool: ToolDefinition; locale: Locale }) => {
  return (
    <Link href={getToolPath(locale, tool)} className={`${styles.link1} group`}>
      <span className={styles.span1} aria-hidden="true">
        {tool.emoji}
      </span>
      <div className={styles.div1}>
        <div className={styles.div2}>
          <h3 className={styles.h31}>{tool.title[locale]}</h3>
          <ArrowUpRight className={styles.arrowUpRight1} aria-hidden="true" />
        </div>
        <p className={styles.p1}>{tool.description[locale]}</p>
      </div>
    </Link>
  );
};
