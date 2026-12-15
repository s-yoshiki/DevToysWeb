'use client';

import { AlertTriangle, ChevronDown, ListChecks } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { findToolGuide } from '@/libs/domain/tool-guides';
import styles from './workspace-guide.module.css';

/**
 * Collapsible "how to use" / "notes" panel shown below every workspace. Renders
 * nothing when the catalog entry carries neither list, so tools opt in simply by
 * adding `usage` and/or `notes` to their definition.
 */
export const WorkspaceGuide = ({ tool }: { tool: ToolDefinition }) => {
  const { locale, dictionary } = useLocale();
  const guide = findToolGuide(tool.slug);
  const usage = guide?.usage[locale] ?? [];
  const notes = guide?.notes[locale] ?? [];
  if (usage.length === 0 && notes.length === 0) return null;

  return (
    <details className={`${styles.details1} group`}>
      <summary className={styles.summary1}>
        <span>
          {dictionary.howToUse}
          {notes.length > 0 && ` / ${dictionary.cautions}`}
        </span>
        <ChevronDown className={styles.chevronDown1} aria-hidden="true" />
      </summary>
      <div className={styles.div1}>
        {usage.length > 0 && (
          <section aria-label={dictionary.howToUse}>
            <h2 className={styles.h21}>
              <ListChecks className={styles.listChecks1} aria-hidden="true" />
              {dictionary.howToUse}
            </h2>
            <ol className={styles.ol1}>
              {usage.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        )}
        {notes.length > 0 && (
          <section aria-label={dictionary.cautions}>
            <h2 className={styles.h21}>
              <AlertTriangle className={styles.alertTriangle1} aria-hidden="true" />
              {dictionary.cautions}
            </h2>
            <ul className={styles.ul1}>
              {notes.map((note) => (
                <li key={note} className={styles.li1}>
                  <span aria-hidden="true" className={styles.span1}>
                    •
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </details>
  );
};
