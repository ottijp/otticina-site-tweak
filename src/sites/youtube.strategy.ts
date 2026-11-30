import type { SiteStrategy } from './types.js'

export default {
  matches: (url) => url.hostname === 'www.youtube.com',
  async start() {
    const style = document.createElement('style')
    style.textContent = `
      .ytp-volume-area {
        align-items: center;
      }
      .ytp-volume-panel {
        width: 230px !important;
      }
      .otticina-volume-label {
        display: inline-block;
        width: 40px;
        color: white;
        font: 12px/48px sans-serif;
        text-align: center;
        vertical-align: top;
        pointer-events: none;
      }
      .ytp-volume-panel .ytp-volume-slider {
        width: 210px !important;
        max-width: none !important;
        overflow: visible !important;
        background: linear-gradient(to right, white var(--otticina-volume-position, 0%),
          rgba(255, 255, 255, 0.3) var(--otticina-volume-position, 0%)) center / 100% 3px no-repeat !important;
      }
      .ytp-volume-panel .ytp-volume-slider-handle {
        left: var(--otticina-volume-position, 0%) !important;
        margin-left: 0 !important;
        transform: translateX(-50%) !important;
      }
      .ytp-volume-panel .ytp-volume-slider-handle::before,
      .ytp-volume-panel .ytp-volume-slider-handle::after {
        display: none !important;
      }
    `
    document.head.append(style)

    function syncVolume(video: HTMLVideoElement) {
      const player = video.closest<HTMLElement>('.html5-video-player')
      const volume = video.muted ? 0 : video.volume * 100
      player?.style.setProperty('--otticina-volume-position', `${volume}%`)
      const label = player?.querySelector<HTMLElement>('.otticina-volume-label')
      if (label) {
        const text = `${Math.round(volume)}%`
        if (label.textContent !== text) label.textContent = text
      }
    }

    for (const event of ['volumechange', 'loadedmetadata']) {
      document.addEventListener(
        event,
        (e) => {
          if (e.target instanceof HTMLVideoElement) syncVolume(e.target)
        },
        true,
      )
    }
    function scanPlayers() {
      for (const panel of document.querySelectorAll<HTMLElement>('.ytp-volume-panel')) {
        const player = panel.closest<HTMLElement>('.html5-video-player')
        if (!player) continue
        let label = player.querySelector<HTMLElement>('.otticina-volume-label')
        if (!label) {
          label = document.createElement('span')
          label.className = 'otticina-volume-label'
          panel.insertAdjacentElement('afterend', label)
        }
        const video = player.querySelector('video')
        if (video) syncVolume(video)
      }
    }
    let scanPending = false
    new MutationObserver(() => {
      if (scanPending) return
      scanPending = true
      requestAnimationFrame(() => {
        scanPending = false
        scanPlayers()
      })
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
    })
    scanPlayers()

    document.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0 || !(event.target instanceof Element)) return
        const slider = event.target.closest<HTMLElement>('.ytp-volume-slider')
        const video = slider?.closest('.html5-video-player')?.querySelector('video')
        if (!slider || !video) return
        event.preventDefault()
        event.stopImmediatePropagation()

        function update(clientX: number) {
          if (!slider || !video) return
          const bounds = slider.getBoundingClientRect()
          if (!bounds.width) return
          video.volume = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width))
          video.muted = false
          syncVolume(video)
        }
        update(event.clientX)
        const pointerId = event.pointerId
        function move(e: PointerEvent) {
          if (e.pointerId !== pointerId) return
          e.preventDefault()
          update(e.clientX)
        }
        function stop(e: PointerEvent) {
          if (e.pointerId !== pointerId) return
          window.removeEventListener('pointermove', move, true)
          window.removeEventListener('pointerup', stop, true)
          window.removeEventListener('pointercancel', stop, true)
        }
        window.addEventListener('pointermove', move, true)
        window.addEventListener('pointerup', stop, true)
        window.addEventListener('pointercancel', stop, true)
      },
      true,
    )
  },
} satisfies SiteStrategy
