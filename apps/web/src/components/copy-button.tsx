import { Check, Clipboard } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { useCopy } from '@/hooks/use-copy';
import styles from './copy-button.module.css';

type CopyButtonProps = {
  value: string;
  /** Icon-only form for per-row copies, so a list does not repeat the label. */
  iconOnly?: boolean;
};

export const CopyButton = ({ value, iconOnly = false }: CopyButtonProps) => {
  const { dictionary } = useLocale();
  const { copied, copy } = useCopy();
  const label = copied ? dictionary.copied : dictionary.copy;
  const icon = copied ? (
    <Check className={styles.check1} />
  ) : (
    <Clipboard className={styles.clipboard1} />
  );

  if (iconOnly) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={!value}
        aria-label={label}
        title={label}
        onClick={() => void copy(value)}
      >
        {icon}
      </Button>
    );
  }

  return (
    <Button variant="ghost" size="sm" disabled={!value} onClick={() => void copy(value)}>
      {icon}
      {label}
    </Button>
  );
};
