import { ZeptoResult } from '../../types'
import { SpeedtestMetrics } from './speedtest/types'

const DIGITS_THRESHOLD = 99999
const DEFAULT_DOWNLOAD_SPEED = '0.00'

const qualityClasses = [
  'speedtest-quality-value-1',
  'speedtest-quality-value-2',
  'speedtest-quality-value-3',
  'speedtest-quality-value-4',
  'speedtest-quality-value-5',
]

type SpeedQuality = 0 | 1 | 2 | 3 | 4 | 5

export const getDownloadQuality = (speedValue: number): SpeedQuality => {
  if (!speedValue) {
    return 0
  }
  if (speedValue < 3) {
    return 1
  }
  if (speedValue < 7) {
    return 2
  }
  if (speedValue < 13) {
    return 3
  }
  if (speedValue < 25) {
    return 4
  }
  return 5
}

export const getPingQuality = (pingValue: number): SpeedQuality => {
  if (!pingValue) {
    return 0
  }
  if (pingValue < 20) {
    return 5
  }
  if (pingValue < 50) {
    return 4
  }
  if (pingValue < 100) {
    return 3
  }
  if (pingValue < 150) {
    return 2
  }
  return 1
}

export const generateQualityHtml = (quality: SpeedQuality): string => {
  const html = []
  const qualityClassName = quality > 0 ? qualityClasses[quality - 1] : ''

  for (let i = 0; i < qualityClasses.length; i++) {
    if (i < quality) {
      html.push(
        `<div class="speedtest-quality-content-item ${qualityClassName}"></div>`,
      )
    } else {
      html.push('<div class="speedtest-quality-content-item"></div>')
    }
  }

  return html.join('')
}

export const drawSummary = (
  customMetrics: SpeedtestMetrics,
  vodContainer: ZeptoResult,
  liveContainer: ZeptoResult,
) => {
  const { connectionSpeed, ping } = customMetrics

  const downloadQuality = getDownloadQuality(connectionSpeed)
  const pingQuality = getPingQuality(ping)
  const liveQuality = Math.min(downloadQuality, pingQuality) as SpeedQuality
  const vodHtml = generateQualityHtml(downloadQuality)
  const liveHtml = generateQualityHtml(liveQuality)

  vodContainer.html(vodHtml)
  liveContainer.html(liveHtml)
}

type ColorValue = string

const colorTab: Record<SpeedQuality, ColorValue> = {
  0: '#dddddd',
  1: '#df564d',
  2: '#df934d',
  3: '#dfd04d',
  4: '#c2df4d',
  5: '#73df4d',
}

const getColor = (speedValue: number): string => {
  return colorTab[getDownloadQuality(speedValue)]
}

export function drawSpeedTestResults(
  canvas: HTMLCanvasElement,
  drawSize: number,
  speedtestResults: number[],
) {
  const ctx = (canvas as HTMLCanvasElement).getContext('2d')
  if (!ctx) {
    return
  }
  ctx.clearRect(
    0,
    0,
    (canvas as HTMLCanvasElement).width,
    (canvas as HTMLCanvasElement).height,
  )

  const barWidth = (canvas as HTMLCanvasElement).width / drawSize

  for (let i = 0; i < speedtestResults.length; i++) {
    const height = (speedtestResults[i] / 100) * canvas.height // assuming max speed is 100 for 100% height

    ctx.fillStyle = getColor(speedtestResults[i])
    ctx.fillRect(
      i * barWidth,
      (canvas as HTMLCanvasElement).height - height,
      barWidth,
      height,
    )
  }
}

function limitDigits(value: number): string {
  return value > DIGITS_THRESHOLD ? '> ' + DIGITS_THRESHOLD : value.toFixed(2)
}
