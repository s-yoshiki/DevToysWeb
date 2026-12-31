import { CornerUpRight } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { findTool } from '@/libs/domain/catalog';
import {
  type HandoffKind,
  type HandoffTarget,
  handoffTargets,
  setHandoff,
} from '@/libs/domain/handoff';
import { getToolPath } from '@/libs/domain/tool-path';
import { useRouter } from '@/libs/navigation';
import styles from './handoff-menu.module.css';

/** Opens another tool with this one's output already in its input. */
export const HandoffMenu = ({
  from,
  kind,
  value,
}: {
  from: string;
  kind: HandoffKind;
  value: string;
}) => {
  const { locale, dictionary } = useLocale();
  const router = useRouter();

  const send = ({ slug, query }: HandoffTarget) => {
    const tool = findTool(slug);
    if (!tool) return;
    setHandoff(slug, value);
    router.push(`${getToolPath(locale, tool)}${query ? `?${query}` : ''}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={!value}
        render={<Button variant="ghost" size="sm" aria-label={dictionary.sendTo} />}
      >
        <CornerUpRight className={styles.icon} />
        <span className={styles.label}>{dictionary.sendTo}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={styles.menu}>
        {handoffTargets(kind, from).map((target) => {
          const tool = findTool(target.slug);
          if (!tool) return null;
          const Icon = tool.icon;
          return (
            <DropdownMenuItem key={target.slug} onClick={() => send(target)}>
              <Icon className={styles.icon} aria-hidden="true" />
              {tool.title[locale]}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
