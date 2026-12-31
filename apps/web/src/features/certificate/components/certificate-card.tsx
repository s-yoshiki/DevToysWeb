import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { useTranslate } from '@/hooks/use-translate';
import type { Certificate, NameAttribute } from '../functions/certificate';
import { validityStatus } from '../functions/status';
import { useFingerprints } from '../hooks/use-certificate';
import styles from './certificate-workspace.module.css';

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className={styles.row}>
    <dt className={styles.term}>{label}</dt>
    <dd className={styles.value}>{children}</dd>
  </div>
);

const Name = ({ attributes }: { attributes: NameAttribute[] }) => (
  <ul>
    {attributes.map((attribute, index) => (
      <li key={index}>
        <span className={styles.muted}>{attribute.name}=</span>
        {attribute.value}
      </li>
    ))}
  </ul>
);

export const CertificateCard = ({
  certificate,
  der,
  now,
  index,
}: {
  certificate: Certificate;
  der: Uint8Array;
  now: number | undefined;
  index: number;
}) => {
  const t = useTranslate();
  const { locale } = useLocale();
  const fingerprints = useFingerprints(der);
  const status =
    now === undefined
      ? undefined
      : validityStatus(certificate.notBefore, certificate.notAfter, now);
  const statusText =
    status &&
    {
      valid: t(`有効（残り${status.days}日）`, `Valid (${status.days} days remaining)`),
      expired: t(`期限切れ（${status.days}日前）`, `Expired (${status.days} days ago)`),
      'not-yet-valid': t(
        `有効期間前（開始まで${status.days}日）`,
        `Not yet valid (starts in ${status.days} days)`,
      ),
    }[status.state];
  const date = (value: Date) =>
    `${new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeStyle: 'medium',
      timeZone: 'UTC',
    }).format(value)} UTC`;
  const { publicKey, basicConstraints } = certificate;
  const commonName = certificate.subject.find((attribute) => attribute.name === 'CN')?.value;

  return (
    <article className={styles.card}>
      <header className={styles.cardHeader}>
        <h2 className={styles.title}>
          #{index + 1} {commonName}
        </h2>
        {status && <span className={styles[status.state]}>{statusText}</span>}
      </header>
      <dl>
        <Row label={t('サブジェクト', 'Subject')}>
          <Name attributes={certificate.subject} />
        </Row>
        <Row label={t('発行者', 'Issuer')}>
          <Name attributes={certificate.issuer} />
        </Row>
        <Row label={t('有効期間の開始', 'Not before')}>{date(certificate.notBefore)}</Row>
        <Row label={t('有効期間の終了', 'Not after')}>{date(certificate.notAfter)}</Row>
        <Row label={t('サブジェクト代替名 (SAN)', 'Subject alternative names')}>
          {certificate.subjectAltNames.length === 0 ? (
            '—'
          ) : (
            <ul>
              {certificate.subjectAltNames.map((san, i) => (
                <li key={i}>
                  <span className={styles.muted}>{san.kind.toUpperCase()}: </span>
                  {san.value}
                </li>
              ))}
            </ul>
          )}
        </Row>
        <Row label={t('公開鍵', 'Public key')}>
          {[publicKey.algorithm, publicKey.bits && `${publicKey.bits} bit`, publicKey.curve]
            .filter(Boolean)
            .join(' / ')}
        </Row>
        <Row label={t('署名アルゴリズム', 'Signature algorithm')}>
          {certificate.signatureAlgorithm}
        </Row>
        <Row label={t('シリアル番号', 'Serial number')}>{certificate.serialHex}</Row>
        <Row label={t('バージョン', 'Version')}>{certificate.version}</Row>
        <Row label={t('基本制約', 'Basic constraints')}>
          {basicConstraints
            ? `CA: ${basicConstraints.ca ? 'TRUE' : 'FALSE'}${
                basicConstraints.pathLength === undefined
                  ? ''
                  : `, pathLen: ${basicConstraints.pathLength}`
              }`
            : '—'}
        </Row>
        <Row label={t('鍵の用途', 'Key usage')}>{certificate.keyUsage?.join(', ') || '—'}</Row>
        <Row label={t('拡張鍵用途', 'Extended key usage')}>
          {certificate.extendedKeyUsage?.join(', ') || '—'}
        </Row>
        {(['sha256', 'sha1'] as const).map((key) => (
          <Row key={key} label={`${key === 'sha256' ? 'SHA-256' : 'SHA-1'} fingerprint`}>
            <div className={styles.fingerprint}>
              <code>{fingerprints?.[key] ?? '…'}</code>
              <CopyButton value={fingerprints?.[key] ?? ''} iconOnly />
            </div>
          </Row>
        ))}
      </dl>
    </article>
  );
};
