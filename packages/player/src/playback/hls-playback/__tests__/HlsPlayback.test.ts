import { vi, describe, it, expect, beforeEach } from 'vitest'
import HLSJS from 'hls.js'

import HlsPlayback from '../HlsPlayback'

vi.mock('hls.js', () => ({
  default: {
    isSupported: vi.fn(),
  },
}))

describe('HlsPlayback', () => {
  describe('canPlay', () => {
    describe('when not supported', () => {
      beforeEach(() => {
        vi.mocked(HLSJS.isSupported).mockReturnValue(false)
      })
      describe.each([
        ['/123123_1232', 'application/x-mpegurl'],
        ['/123123_1232', 'application/vnd.apple.mpegurl'],
        ['/123123_1232.m3u8', undefined],
      ])('%s %s', (resource, mimeType) => {
        it('should return false', () => {
          expect(HlsPlayback.canPlay(resource, mimeType)).toBe(false)
        })
      })
    })
    describe('when supported', () => {
      beforeEach(() => {
        vi.mocked(HLSJS.isSupported).mockReturnValue(true)
      })
      describe.each([
        ['/123123_1232', 'application/x-mpegurl', true],
        ['/123123_1232', 'application/vnd.apple.mpegurl', true],
        ['/123123_1232.m3u8', undefined, true],
        ['/123123_1232.mpd', undefined, false],
        ['/123123_1232.m3u8', 'video/mp4', false],
        ['/123123_1232', 'video/mp4', false],
      ])('%s %s', (resource, mimeType, expected) => {
        it('should respect the mime type if present and file extention otherwise', () => {
          expect(HlsPlayback.canPlay(resource, mimeType)).toBe(expected)
        })
      })
    })
  })

  describe('ICM-54051 regression: non-numeric manifest width/height', () => {
    // _onLevelSwitched builds its PLAYBACK_BITRATE payload straight from
    // hls.js's level objects (not from the already-sanitized `levels`
    // getter), so it needs its own numeric coercion. width/height on an
    // hls.js level come from EXT-X-STREAM-INF RESOLUTION and are not
    // guaranteed to be numeric.
    it('should emit a finite numeric width/height even for a malformed level', () => {
      const playback = new HlsPlayback({ src: 'http://example.com/a.m3u8' })
      const triggerSpy = vi.fn()
      // @ts-ignore private member, test-only access
      playback.trigger = triggerSpy
      // @ts-ignore private member, test-only access
      playback._hls = {
        levels: [
          {
            width: '0"><img src=x onerror=alert(1)>',
            height: '1"><img src=x onerror=alert(1)>',
            bitrate: 300000,
            videoCodec: 'avc1',
          },
        ],
      }
      // @ts-ignore private method, test-only access
      playback._onLevelSwitched({}, { level: 0 })

      const call = triggerSpy.mock.calls.find(
        ([event]) => event === 'playback:bitrate',
      )
      expect(call).toBeDefined()
      const [, payload] = call!
      expect(typeof payload.width).toBe('number')
      expect(typeof payload.height).toBe('number')
      expect(Number.isFinite(payload.width)).toBe(true)
      expect(Number.isFinite(payload.height)).toBe(true)
    })
  })
})
