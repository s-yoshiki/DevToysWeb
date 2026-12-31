import { useEffect, useState } from 'react';
import {
  type BatterySnapshot,
  type ConnectionSnapshot,
  describeDevice,
  type InfoGroup,
} from '../functions/device-info';

type BatteryLike = BatterySnapshot & EventTarget;
type ConnectionLike = ConnectionSnapshot & Partial<EventTarget>;

type ExtendedNavigator = Navigator & {
  deviceMemory?: number;
  connection?: ConnectionLike;
  getBattery?: () => Promise<BatteryLike>;
};

const collect = (battery: BatteryLike | null): InfoGroup[] => {
  const nav = navigator as ExtendedNavigator;
  return describeDevice({
    screen: {
      width: window.screen.width,
      height: window.screen.height,
      colorDepth: window.screen.colorDepth,
      orientation: window.screen.orientation?.type,
    },
    viewport: { width: window.innerWidth, height: window.innerHeight },
    pixelRatio: window.devicePixelRatio,
    cpuCores: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    touchPoints: nav.maxTouchPoints ?? 0,
    language: nav.language,
    languages: nav.languages ?? [],
    platform: nav.platform,
    vendor: nav.vendor,
    cookieEnabled: nav.cookieEnabled,
    doNotTrack: nav.doNotTrack,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timezoneOffset: new Date().getTimezoneOffset(),
    userAgent: nav.userAgent,
    online: nav.onLine,
    connection: nav.connection,
    battery,
  });
};

export const useDeviceInfo = () => {
  const [groups, setGroups] = useState<InfoGroup[]>([]);

  useEffect(() => {
    let active = true;
    let battery: BatteryLike | null = null;

    const refresh = () => {
      if (active) setGroups(collect(battery));
    };

    const nav = navigator as ExtendedNavigator;
    if (nav.getBattery) {
      nav
        .getBattery()
        .then((result) => {
          if (!active) return;
          battery = result;
          result.addEventListener('levelchange', refresh);
          result.addEventListener('chargingchange', refresh);
          refresh();
        })
        .catch(refresh);
    }
    refresh();

    const windowEvents = ['resize', 'online', 'offline', 'languagechange'] as const;
    for (const type of windowEvents) window.addEventListener(type, refresh);
    nav.connection?.addEventListener?.('change', refresh);

    return () => {
      active = false;
      for (const type of windowEvents) window.removeEventListener(type, refresh);
      nav.connection?.removeEventListener?.('change', refresh);
      battery?.removeEventListener('levelchange', refresh);
      battery?.removeEventListener('chargingchange', refresh);
    };
  }, []);

  return groups;
};
