import type { Locale } from '@/i18n/dictionaries';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { getToolPath } from '@/libs/domain/tool-path';
import { Link } from '@/libs/navigation';
import styles from './tool-link-list.module.css';

/** Dense icon + name links, for surfaces that list many tools at once. */
export const ToolLinkList = ({ tools, locale }: { tools: ToolDefinition[]; locale: Locale }) => (
  <ul className={styles.list}>
    {tools.map((tool) => {
      const Icon = tool.icon;
      return (
        <li key={tool.slug}>
          <Link
            href={getToolPath(locale, tool)}
            title={tool.description[locale]}
            className={styles.link}
          >
            <Icon className={styles.icon} aria-hidden="true" />
            <span className={styles.name}>{tool.title[locale]}</span>
          </Link>
        </li>
      );
    })}
  </ul>
);
