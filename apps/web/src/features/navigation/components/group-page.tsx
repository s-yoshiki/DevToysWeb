import { useLocale } from '@/components/locale-provider';
import { ToolCardGrid } from '@/components/tool-card-grid';
import { groupIcons, groupOrder, type ToolGroup, toolsByGroup } from '@/libs/domain/catalog';
import { getGroupPath } from '@/libs/domain/tool-path';
import { Link } from '@/libs/navigation';
import styles from './group-page.module.css';

export const GroupPage = ({ group }: { group: ToolGroup }) => {
  const { locale, dictionary } = useLocale();
  const copy = dictionary.groups[group];

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{copy.title}</h1>
      <p className={styles.lead}>{copy.description}</p>
      <ToolCardGrid tools={toolsByGroup(group)} locale={locale} heading="h2" />

      <nav className={styles.others} aria-label={dictionary.otherGroups}>
        <p className={styles.othersTitle}>{dictionary.otherGroups}</p>
        <ul className={styles.list}>
          {groupOrder
            .filter((other) => other !== group)
            .map((other) => {
              const Icon = groupIcons[other];
              return (
                <li key={other}>
                  <Link href={getGroupPath(locale, other)} className={styles.link}>
                    <Icon className={styles.icon} aria-hidden="true" />
                    {dictionary.groups[other].title}
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>
    </div>
  );
};
