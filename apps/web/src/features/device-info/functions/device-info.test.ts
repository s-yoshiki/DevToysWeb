import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { type DeviceSnapshot, describeDevice, formatUtcOffset, toJson } from './device-info';

const snapshot: DeviceSnapshot = {
  screen: { width: 1920, height: 1080, colorDepth: 24 },
  viewport: { width: 800, height: 600 },
  pixelRatio: 2,
  touchPoints: 0,
  language: 'ja',
  languages: ['ja', 'en-US'],
  platform: '',
  vendor: '',
  cookieEnabled: true,
  doNotTrack: null,
  timeZone: 'Asia/Tokyo',
  timezoneOffset: -540,
  userAgent: 'test-agent',
  online: false,
};

describe('formatUtcOffset', () => {
  it('flips the sign of getTimezoneOffset', () => {
    assert.equal(formatUtcOffset(-540), 'UTC+09:00');
    assert.equal(formatUtcOffset(210), 'UTC-03:30');
    assert.equal(formatUtcOffset(0), 'UTC+00:00');
  });
});

describe('describeDevice', () => {
  it('keeps the online state without the Network Information API', () => {
    const data = JSON.parse(toJson(describeDevice(snapshot)));
    assert.deepEqual(data.Network, { Online: 'No' });
    assert.equal(data.Browser['Preferred languages'], 'ja, en-US');
    assert.equal(data.Browser['Time zone'], 'Asia/Tokyo (UTC+09:00)');
    assert.equal(data.Browser['Do Not Track'], 'Unspecified');
  });
});
