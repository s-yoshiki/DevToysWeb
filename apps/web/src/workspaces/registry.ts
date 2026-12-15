import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { WorkspaceKey, WorkspaceProps } from './types';

/*
 * Each workspace is its own chunk. Importing them eagerly put every tool's code
 * (and its libraries) into the shared bundle that the home page and every other
 * tool page had to download. `dynamic` keeps server rendering, so the exported
 * HTML still contains the tool UI and only the matching chunk is preloaded.
 */
const lazy = (load: () => Promise<ComponentType<WorkspaceProps>>) => dynamic(load);

/**
 * Single lookup from a catalog entry's `workspace` discriminator to its
 * interface. Adding a tool means adding a folder and one line here.
 */
export const workspaces: Record<WorkspaceKey, ComponentType<WorkspaceProps>> = {
  default: lazy(() => import('@/features/converter').then((m) => m.ConverterWorkspace)),
  'base64-image': lazy(() => import('@/features/base64-image').then((m) => m.Base64ImageWorkspace)),
  badge: lazy(() => import('./badge/badge-workspace').then((m) => m.BadgeWorkspace)),
  'basic-auth': lazy(() => import('@/features/basic-auth').then((m) => m.BasicAuthWorkspace)),
  calculator: lazy(() => import('@/features/calculator').then((m) => m.CalculatorWorkspace)),
  camera: lazy(() => import('@/features/camera').then((m) => m.CameraWorkspace)),
  'char-width': lazy(() => import('@/features/char-width').then((m) => m.CharWidthWorkspace)),
  cidr: lazy(() => import('@/features/cidr').then((m) => m.CidrWorkspace)),
  color: lazy(() => import('@/features/color').then((m) => m.ColorWorkspace)),
  'connection-info': lazy(() =>
    import('@/features/connection-info').then((m) => m.ConnectionInfoWorkspace),
  ),
  cron: lazy(() => import('@/features/cron').then((m) => m.CronWorkspace)),
  'date-calc': lazy(() => import('@/features/date-calc').then((m) => m.DateCalcWorkspace)),
  curl: lazy(() => import('@/features/curl').then((m) => m.CurlWorkspace)),
  'device-info': lazy(() => import('@/features/device-info').then((m) => m.DeviceInfoWorkspace)),
  drawing: lazy(() => import('@/features/drawing').then((m) => m.DrawingWorkspace)),
  emoji: lazy(() => import('@/features/emoji').then((m) => m.EmojiWorkspace)),
  exif: lazy(() => import('@/features/exif').then((m) => m.ExifWorkspace)),
  'fancy-text': lazy(() => import('@/features/fancy-text').then((m) => m.FancyTextWorkspace)),
  geolocation: lazy(() => import('@/features/geolocation').then((m) => m.GeolocationWorkspace)),
  'github-search': lazy(() =>
    import('@/features/github-search').then((m) => m.GithubSearchWorkspace),
  ),
  glob: lazy(() => import('@/features/glob').then((m) => m.GlobWorkspace)),
  'gmail-search': lazy(() => import('@/features/gmail-search').then((m) => m.GmailSearchWorkspace)),
  'google-search': lazy(() =>
    import('@/features/google-search').then((m) => m.GoogleSearchWorkspace),
  ),
  'heic-convert': lazy(() => import('@/features/heic-convert').then((m) => m.HeicConvertWorkspace)),
  hmac: lazy(() => import('@/features/hmac').then((m) => m.HmacWorkspace)),
  'http-status': lazy(() => import('@/features/http-status').then((m) => m.HttpStatusWorkspace)),
  'image-compress': lazy(() =>
    import('@/features/image-compress').then((m) => m.ImageCompressWorkspace),
  ),
  'image-convert': lazy(() =>
    import('@/features/image-convert').then((m) => m.ImageConvertWorkspace),
  ),
  'image-format': lazy(() => import('@/features/image-format').then((m) => m.ImageFormatWorkspace)),
  invisible: lazy(() => import('@/features/invisible').then((m) => m.InvisibleWorkspace)),
  'json-query': lazy(() => import('@/features/json-query').then((m) => m.JsonQueryWorkspace)),
  'json-types': lazy(() => import('@/features/json-types').then((m) => m.JsonTypesWorkspace)),
  'js-runner': lazy(() => import('@/features/js-runner').then((m) => m.JsRunnerWorkspace)),
  jwt: lazy(() => import('@/features/jwt').then((m) => m.JwtWorkspace)),
  kaomoji: lazy(() => import('@/features/kaomoji').then((m) => m.KaomojiWorkspace)),
  'list-utils': lazy(() => import('@/features/list-utils').then((m) => m.ListUtilsWorkspace)),
  lorem: lazy(() => import('@/features/lorem').then((m) => m.LoremWorkspace)),
  markdown: lazy(() => import('@/features/markdown').then((m) => m.MarkdownWorkspace)),
  mermaid: lazy(() => import('@/features/mermaid').then((m) => m.MermaidWorkspace)),
  mojibake: lazy(() => import('@/features/mojibake').then((m) => m.MojibakeWorkspace)),
  'number-base': lazy(() => import('@/features/number-base').then((m) => m.NumberBaseWorkspace)),
  'ogp-check': lazy(() => import('@/features/ogp-check').then((m) => m.OgpCheckWorkspace)),
  'png-transparent': lazy(() =>
    import('@/features/png-transparent').then((m) => m.PngTransparentWorkspace),
  ),
  'qr-code': lazy(() => import('@/features/qr-code').then((m) => m.QrCodeWorkspace)),
  'qr-scanner': lazy(() => import('@/features/qr-scanner').then((m) => m.QrScannerWorkspace)),
  regex: lazy(() => import('@/features/regex').then((m) => m.RegexWorkspace)),
  'scientific-calculator': lazy(() =>
    import('@/features/calculator').then((m) => m.ScientificCalculatorWorkspace),
  ),
  selector: lazy(() => import('@/features/selector').then((m) => m.SelectorWorkspace)),
  'seo-check': lazy(() => import('@/features/seo-check').then((m) => m.SeoCheckWorkspace)),
  'site-diagnostics': lazy(() =>
    import('@/features/site-diagnostics').then((m) => m.SiteDiagnosticsWorkspace),
  ),
  stopwatch: lazy(() => import('@/features/stopwatch').then((m) => m.StopwatchWorkspace)),
  'string-escape': lazy(() =>
    import('@/features/string-escape').then((m) => m.StringEscapeWorkspace),
  ),
  subnet: lazy(() => import('@/features/subnet').then((m) => m.SubnetWorkspace)),
  svg: lazy(() => import('@/features/svg').then((m) => m.SvgWorkspace)),
  'test-data': lazy(() => import('@/features/test-data').then((m) => m.TestDataWorkspace)),
  'text-analyzer': lazy(() =>
    import('@/features/text-analyzer').then((m) => m.TextAnalyzerWorkspace),
  ),
  'text-diff': lazy(() => import('@/features/text-diff').then((m) => m.TextDiffWorkspace)),
  'time-signal': lazy(() => import('@/features/time-signal').then((m) => m.TimeSignalWorkspace)),
  timer: lazy(() => import('@/features/timer').then((m) => m.TimerWorkspace)),
  timezone: lazy(() => import('@/features/timezone').then((m) => m.TimezoneWorkspace)),
  'unit-convert': lazy(() => import('@/features/unit-convert').then((m) => m.UnitConvertWorkspace)),
  'unix-time': lazy(() => import('@/features/unix-time').then((m) => m.UnixTimeWorkspace)),
  'url-parser': lazy(() => import('@/features/url-parser').then((m) => m.UrlParserWorkspace)),
  uuid: lazy(() => import('@/features/uuid').then((m) => m.UuidWorkspace)),
  whois: lazy(() => import('@/features/whois').then((m) => m.WhoisWorkspace)),
  'world-clock': lazy(() => import('@/features/world-clock').then((m) => m.WorldClockWorkspace)),
  'x-search': lazy(() => import('@/features/x-search').then((m) => m.XSearchWorkspace)),
};
