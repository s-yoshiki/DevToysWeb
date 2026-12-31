export type Localized = { ja: string; en: string };
export type InfoRow = {
  label: Localized;
  value: string | Localized;
  /** Long values get their own line and a copy button. */
  copyable?: boolean;
};
export type InfoGroup = { title: Localized; rows: InfoRow[] };

export type ConnectionSnapshot = {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
};

export type BatterySnapshot = { level: number; charging: boolean };

export type DeviceSnapshot = {
  screen: { width: number; height: number; colorDepth: number; orientation?: string };
  viewport: { width: number; height: number };
  pixelRatio: number;
  cpuCores?: number;
  deviceMemory?: number;
  touchPoints: number;
  language: string;
  languages: readonly string[];
  platform: string;
  vendor: string;
  cookieEnabled: boolean;
  doNotTrack: string | null;
  timeZone: string;
  /** As returned by `Date#getTimezoneOffset`: minutes, positive west of UTC. */
  timezoneOffset: number;
  userAgent: string;
  online: boolean;
  connection?: ConnectionSnapshot;
  battery?: BatterySnapshot | null;
};

const yesNo = (value: boolean): Localized =>
  value ? { ja: 'はい', en: 'Yes' } : { ja: 'いいえ', en: 'No' };

const pad = (value: number) => String(value).padStart(2, '0');

export const formatUtcOffset = (timezoneOffset: number) => {
  const minutes = Math.abs(timezoneOffset);
  const sign = timezoneOffset > 0 ? '-' : '+';
  return `UTC${sign}${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
};

const doNotTrackLabel = (value: string | null): string | Localized => {
  if (value === '1' || value === 'yes') return { ja: '有効', en: 'Enabled' };
  if (value === '0' || value === 'no') return { ja: '無効', en: 'Disabled' };
  return { ja: '未指定', en: 'Unspecified' };
};

export const describeDevice = (device: DeviceSnapshot): InfoGroup[] => {
  const { connection, battery, screen, viewport } = device;

  const network: InfoRow[] = [
    { label: { ja: 'オンライン', en: 'Online' }, value: yesNo(device.online) },
  ];
  if (connection) {
    network.push(
      { label: { ja: '接続種別', en: 'Effective type' }, value: connection.effectiveType ?? '—' },
      {
        label: { ja: '下り速度', en: 'Downlink' },
        value: connection.downlink != null ? `${connection.downlink} Mbps` : '—',
      },
      {
        label: { ja: 'RTT', en: 'Round-trip time' },
        value: connection.rtt != null ? `${connection.rtt} ms` : '—',
      },
      {
        label: { ja: 'データ節約', en: 'Save data' },
        value: connection.saveData == null ? '—' : yesNo(connection.saveData),
      },
    );
  }

  const groups: InfoGroup[] = [
    {
      title: { ja: '画面', en: 'Screen' },
      rows: [
        { label: { ja: '解像度', en: 'Resolution' }, value: `${screen.width} × ${screen.height}` },
        {
          label: { ja: 'ビューポート', en: 'Viewport' },
          value: `${viewport.width} × ${viewport.height}`,
        },
        { label: { ja: 'ピクセル比', en: 'Pixel ratio' }, value: String(device.pixelRatio) },
        { label: { ja: '色深度', en: 'Color depth' }, value: `${screen.colorDepth}-bit` },
        { label: { ja: '向き', en: 'Orientation' }, value: screen.orientation ?? '—' },
      ],
    },
    {
      title: { ja: 'ハードウェア', en: 'Hardware' },
      rows: [
        { label: { ja: 'CPU論理コア数', en: 'CPU cores' }, value: String(device.cpuCores ?? '—') },
        {
          label: { ja: 'メモリ (概算)', en: 'Device memory' },
          value: device.deviceMemory ? `${device.deviceMemory} GB` : '—',
        },
        {
          label: { ja: 'タッチポイント数', en: 'Touch points' },
          value: String(device.touchPoints),
        },
      ],
    },
    {
      title: { ja: 'ブラウザ', en: 'Browser' },
      rows: [
        { label: { ja: '言語', en: 'Language' }, value: device.language },
        {
          label: { ja: '優先言語', en: 'Preferred languages' },
          value: device.languages.join(', ') || device.language,
        },
        {
          label: { ja: 'タイムゾーン', en: 'Time zone' },
          value: `${device.timeZone} (${formatUtcOffset(device.timezoneOffset)})`,
        },
        { label: { ja: 'プラットフォーム', en: 'Platform' }, value: device.platform || '—' },
        { label: { ja: 'ベンダー', en: 'Vendor' }, value: device.vendor || '—' },
        { label: { ja: 'Cookie有効', en: 'Cookies enabled' }, value: yesNo(device.cookieEnabled) },
        {
          label: { ja: 'Do Not Track', en: 'Do Not Track' },
          value: doNotTrackLabel(device.doNotTrack),
        },
        {
          label: { ja: 'User Agent', en: 'User agent' },
          value: device.userAgent,
          copyable: true,
        },
      ],
    },
    { title: { ja: 'ネットワーク', en: 'Network' }, rows: network },
  ];

  if (battery) {
    groups.push({
      title: { ja: 'バッテリー', en: 'Battery' },
      rows: [
        { label: { ja: '残量', en: 'Level' }, value: `${Math.round(battery.level * 100)}%` },
        { label: { ja: '充電中', en: 'Charging' }, value: yesNo(battery.charging) },
      ],
    });
  }

  return groups;
};

/** English keys and values, so the export is the same in either locale. */
export const toJson = (groups: InfoGroup[]) =>
  JSON.stringify(
    Object.fromEntries(
      groups.map((group) => [
        group.title.en,
        Object.fromEntries(
          group.rows.map((row) => [
            row.label.en,
            typeof row.value === 'string' ? row.value : row.value.en,
          ]),
        ),
      ]),
    ),
    null,
    2,
  );
