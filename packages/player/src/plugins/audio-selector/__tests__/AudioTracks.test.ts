import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Events } from '@clappr/core'

import { ExtendedEvents } from '../../media-control/MediaControl'
import { AudioTracks } from '../AudioTracks'

import { createMockCore, createMockMediaControl } from '../../../testUtils'
// import { LogTracer, Logger, setTracer } from '@gcorevideo/utils'

// Logger.enable('*')
// setTracer(new LogTracer('AudioTracks.test'))

const TRACKS = [
  { id: '1', label: 'English', language: 'en', track: {} },
  { id: '2', label: 'Spanish', language: 'es', track: {} },
]

describe('AudioTracks', () => {
  let core: any
  let mediaControl: any
  let audioTracks: AudioTracks
  beforeEach(() => {
    core = createMockCore()
    mediaControl = createMockMediaControl(core)
    core.getPlugin = vi.fn().mockImplementation((name: string) => {
      if (name === 'media_control') return mediaControl
      return null
    })
    audioTracks = new AudioTracks(core)
    core.emit(Events.CORE_READY)
    core.emit(Events.CORE_ACTIVE_CONTAINER_CHANGED, core.activeContainer)
  })
  describe('basically', () => {
    it('should render button', () => {
      expect(audioTracks.$el.find('#gplayer-audiotracks-button').length).toBe(1)
    })
    it('should render menu hidden', () => {
      expect(
        audioTracks.$el.find('#gplayer-audiotracks-menu').css('display'),
      ).toBe('none')
    })
  })
  describe('until audio tracks are available', () => {
    it('should not mount', () => {
      expect(mediaControl.slot).not.toHaveBeenCalledWith(
        'audiotracks',
        expect.anything(),
      )
    })
  })
  describe('when audio tracks are available', () => {
    beforeEach(() => {
      emitTracksAvailable(core, TRACKS)
    })
    it('should render menu', () => {
      expect(audioTracks.el.innerHTML).toMatchSnapshot()
      expect(
        audioTracks.$el.find('#gplayer-audiotracks-menu').css('display'),
      ).toBe('none')
      const trackItems = audioTracks.$el.find('#gplayer-audiotracks-menu li')
      expect(trackItems.length).toBe(2)
      expect(trackItems.eq(0).text().trim()).toBe('English')
      expect(trackItems.eq(1).text().trim()).toBe('Spanish')
    })
    it('should mount', () => {
      expect(mediaControl.slot).toHaveBeenCalledWith(
        'audiotracks',
        audioTracks.$el,
      )
    })
    describe('when button is clicked', () => {
      beforeEach(() => {
        audioTracks.$el.find('#gplayer-audiotracks-button').click()
      })
      it('should show menu', () => {
        expect(audioTracks.$el.html()).toMatchSnapshot()
        expect(
          audioTracks.$el.find('#gplayer-audiotracks-menu').css('display'),
        ).not.toBe('none')
      })
      it('should collapse all other menus', () => {
        expect(mediaControl.trigger).toHaveBeenCalledWith(
          ExtendedEvents.MEDIACONTROL_MENU_COLLAPSE,
          'audio_tracks',
        )
      })
      describe('when audio track is selected', () => {
        beforeEach(() => {
          audioTracks.$el
            .find('#gplayer-audiotracks-menu [data-item="2"]')
            .click()
        })
        it('should switch to the selected audio track', () => {
          expect(core.activeContainer.switchAudioTrack).toHaveBeenCalledWith(
            '2',
          )
        })
        it('should hide the menu', () => {
          expect(audioTracks.$el.html()).toMatchSnapshot()
          expect(
            audioTracks.$el.find('#gplayer-audiotracks-menu').css('display'),
          ).toBe('none')
          expect(
            audioTracks.$el
              .find('#gplayer-audiotracks-button')
              .attr('aria-expanded'),
          ).toBe('false')
        })
        it('should add changing class to the button', () => {
          expect(
            audioTracks.$el
              .find('#gplayer-audiotracks-button')
              .hasClass('changing'),
          ).toBe(true)
        })
        describe('when current audio track changes', () => {
          beforeEach(() => {
            core.activePlayback.currentAudioTrack =
              core.activePlayback.audioTracks[1]
            core.activePlayback.emit(
              Events.PLAYBACK_AUDIO_CHANGED,
              core.activePlayback.currentAudioTrack,
            )
            core.activeContainer.emit(
              Events.CONTAINER_AUDIO_CHANGED,
              core.activePlayback.currentAudioTrack,
            )
          })
          it('should update button class', () => {
            expect(
              audioTracks.$el
                .find('#gplayer-audiotracks-button')
                .hasClass('changing'),
            ).toBe(false)
          })
          it('should update button label', () => {
            expect(
              audioTracks.$el
                .find('#gplayer-audiotracks-button')
                .text()
                .replace(/\/assets.*\.svg/g, '')
                .trim(),
            ).toBe('Spanish')
          })
          it('should highlight the selected menu item', () => {
            const selectedItem = audioTracks.$el.find(
              '#gplayer-audiotracks-menu .current',
            )
            expect(selectedItem.text().trim()).toBe('Spanish')
            expect(
              selectedItem.find('a[data-item]').hasClass('gcore-skin-active'),
            ).toBe(true)
          })
          it('should unhighlight any previously highlighted menu item', () => {
            expect(
              audioTracks.$el.find('#gplayer-audiotracks-menu li.current')
                .length,
            ).toBe(1)
            expect(
              audioTracks.$el.find(
                '#gplayer-audiotracks-menu a.gcore-skin-active[data-item]',
              ).length,
            ).toBe(1)
          })
        })
      })
    })
    describe('when button is clicked twice', () => {
      beforeEach(() => {
        audioTracks.$el.find('#gplayer-audiotracks-button').click()
        audioTracks.$el.find('#gplayer-audiotracks-button').click()
      })
      it('should collapse the menu', () => {
        expect(
          audioTracks.$el.find('#gplayer-audiotracks-menu').css('display'),
        ).toBe('none')
        expect(
          audioTracks.$el
            .find('#gplayer-audiotracks-button')
            .attr('aria-expanded'),
        ).toBe('false')
      })
    })
    describe('when media control is rendered', () => {
      beforeEach(() => {
        mediaControl.slot.mockClear()
        mediaControl.trigger(Events.MEDIACONTROL_RENDERED)
      })
      it('should remount', () => {
        expect(mediaControl.slot).toHaveBeenCalledWith(
          'audiotracks',
          audioTracks.$el,
        )
      })
    })
  })
  describe('XSS: malicious track metadata from a manifest', () => {
    const PAYLOAD = '<img src=x onerror=__xss__()>'
    const ID_PAYLOAD = '"><img src=x onerror=__xss__()>'
    const MALICIOUS_TRACKS = [
      { id: '1', label: 'English', language: 'en', track: {} },
      { id: ID_PAYLOAD, label: PAYLOAD, language: 'en', track: {} },
    ]
    beforeEach(() => {
      emitTracksAvailable(core, MALICIOUS_TRACKS)
    })
    it('should not materialize an injected element from track metadata', () => {
      expect(audioTracks.el.querySelectorAll('img').length).toBe(0)
    })
    it('should render the label payload as literal text', () => {
      const items = audioTracks.$el.find('#gplayer-audiotracks-menu li')
      expect(items.eq(1).text()).toContain(PAYLOAD)
    })
    it('should keep a malicious track id confined to its attribute value', () => {
      const links = audioTracks.$el.find('#gplayer-audiotracks-menu a[data-item]')
      expect(links.length).toBe(2)
      expect(links.eq(1).attr('data-item')).toBe(ID_PAYLOAD)
    })
    it('should render, mount and highlight a current track with a malicious id', () => {
      mediaControl.slot.mockClear()
      emitTracksAvailable(core, [MALICIOUS_TRACKS[1], TRACKS[0]])
      const current = audioTracks.$el.find('#gplayer-audiotracks-menu li.current')
      expect(current.length).toBe(1)
      expect(current.find('a').attr('data-item')).toBe(ID_PAYLOAD)
      expect(current.find('a').attr('aria-checked')).toBe('true')
      expect(audioTracks.el.querySelectorAll('img').length).toBe(0)
      expect(mediaControl.slot).toHaveBeenCalledWith(
        'audiotracks',
        audioTracks.$el,
      )
    })
    describe.each([
      ['label', { id: '2', label: PAYLOAD, language: 'en', track: {} }],
      // the language is displayed when the track has no label
      ['language', { id: '2', label: '', language: PAYLOAD, track: {} }],
    ])('when the payload is in the %s of the current track', (_, track) => {
      const expectLiteralText = () => {
        const button = audioTracks.$el.find('#gplayer-audiotracks-button-text')
        const items = audioTracks.$el.find('#gplayer-audiotracks-menu li')
        expect(audioTracks.el.querySelectorAll('img').length).toBe(0)
        expect(button.text()).toBe(PAYLOAD)
        expect(items.text()).toContain(PAYLOAD)
      }
      it('should render it as literal text initially', () => {
        emitTracksAvailable(core, [track, TRACKS[0]])
        expectLiteralText()
      })
      it('should render it as literal text after switching to the track', () => {
        emitTracksAvailable(core, [TRACKS[0], track])
        core.activeContainer.emit(Events.CONTAINER_AUDIO_CHANGED, track)
        expectLiteralText()
      })
    })
  })

  describe('when container is clicked', () => {
    beforeEach(() => {
      emitTracksAvailable(core, TRACKS)
      audioTracks.$el.find('#gplayer-audiotracks-button').click()
      core.activeContainer.emit(Events.CONTAINER_CLICK)
    })
    it('should hide the menu', () => {
      expect(
        audioTracks.$el.find('#gplayer-audiotracks-menu').css('display'),
      ).toBe('none')
      expect(
        audioTracks.$el
          .find('#gplayer-audiotracks-button')
          .attr('aria-expanded'),
      ).toBe('false')
    })
  })
})

function emitTracksAvailable(core: any, tracks: any[]) {
  core.activePlayback.audioTracks = tracks
  core.activePlayback.currentAudioTrack = tracks[0]
  core.activePlayback.emit(
    Events.PLAYBACK_AUDIO_AVAILABLE,
    core.activePlayback.audioTracks,
  )
  core.activeContainer.emit(
    Events.CONTAINER_AUDIO_AVAILABLE,
    core.activePlayback.audioTracks,
  )
}
