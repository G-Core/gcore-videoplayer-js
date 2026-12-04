import { Speedtest } from './Speedtest.js'
import {
  type Server,
  type ServerSelector,
  ServerSelectorStrategy,
  type SpeedtestMetrics,
  type TestStatusInfo,
} from './types.js'

const speedTest = new Speedtest()

type SpeedTestConfiguration = {
  serversList: Server[]
  selector: ServerSelector
}

const speedTestConfig: SpeedTestConfiguration = {
  serversList: [],
  selector: {
    strategy: ServerSelectorStrategy.LocateClient,
    myInfoUrl: 'https://gcore.com/.well-known/cdn-debug/json',
    defaultCountry: 'nl',
  },
}

let inited: Promise<void> | null = null

type MetricsCallback = (data: SpeedtestMetrics) => void

export const initSpeedTest = (
  onupdate: MetricsCallback,
  onend: (aborted: boolean) => void,
): Promise<void> => {
  if (inited !== null) {
    return inited
  }
  inited = (async () => {
    speedTest.onupdate = function (data: TestStatusInfo) {
      //callback to update data in UI
      const customMetrics: SpeedtestMetrics = {
        connectionSpeed: getConnectionSpeed(data),
        ping: parseFloat(data.pingStatus),
        jitter: parseFloat(data.jitterStatus),
      }

      onupdate(customMetrics)
    }

    speedTest.onend = function (aborted: boolean) {
      //callback for test ended/aborted
      onend(aborted)
    }

    if (speedTestConfig.serversList.length === 0) {
      throw new Error('Speed test servers are not configured')
    }

    const server = await selectServer(
      speedTestConfig.serversList,
      speedTestConfig.selector,
    )

    speedTest.addTestPoint(server)
    speedTest.setSelectedServer(server)
  })()

  return inited
}

function getConnectionSpeed(data: TestStatusInfo): number {
  if (![0, 1].includes(data.testState) && typeof data.dlStatus === 'number') {
    return data.dlStatus
  }
  return 0
}

async function selectServer(
  serversList: Server[],
  selector: ServerSelector,
): Promise<Server> {
  if (selector.strategy === ServerSelectorStrategy.SelectAny) {
    return serversList[0]
  }
  return fetch(selector.myInfoUrl)
    .then((r) => r.json())
    .then((data) => {
      const country = getCountryCodeFromClientHeaders(
        data.client_headers,
        selector.defaultCountry,
      )
      const server =
        serversList.find((s) => s.country === country) || serversList[0]
      return server
    })
}

export const stopSpeedtest = () => {
  if (speedTest.getState() === 3) {
    speedTest.abort()
  }
}

export const startSpeedtest = () => {
  if (speedTest.getState() !== 3) {
    speedTest.start()
  }
}

export function configureSpeedTest(
  servers: Server[],
  selector: ServerSelector,
) {
  speedTestConfig.serversList.splice(
    0,
    speedTestConfig.serversList.length,
    ...servers,
  )
  speedTestConfig.selector = selector
}

function getCountryCodeFromClientHeaders(
  clientHeaders: Record<string, string>,
  defaultCountry: string,
): string {
  if (clientHeaders && clientHeaders['country']) {
    const m = clientHeaders['country'].match(/'code':\s*'([A-Za-z]{2})'/)
    if (m) {
      return m[1].toLowerCase()
    }
  }
  return defaultCountry
}
