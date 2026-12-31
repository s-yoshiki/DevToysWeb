import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/libs/utils';
import { CopyButton } from './copy-button';
import styles from './result-card.module.css';

/** Read-only result panel with a copy action, used by the single-output tools. */
export const ResultCard = ({
  title,
  value,
  error = false,
  actions,
}: {
  title: string;
  value: string;
  error?: boolean;
  actions?: React.ReactNode;
}) => (
  <Card className={styles.card1}>
    <CardHeader className={styles.cardHeader1}>
      <CardTitle className={styles.cardTitle1}>{title}</CardTitle>
      <div className={styles.actions}>
        {actions}
        <CopyButton value={value} />
      </div>
    </CardHeader>
    <CardContent className={styles.cardContent1}>
      <Textarea
        readOnly
        aria-label={title}
        value={value}
        className={cn(styles.textarea1, error && styles.textarea2)}
      />
    </CardContent>
  </Card>
);
