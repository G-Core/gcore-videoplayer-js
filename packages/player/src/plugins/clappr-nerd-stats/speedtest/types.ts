export type SpeedtestMetrics = {
  ping: number
  jitter: number
  connectionSpeed: number
}

export type Server = {
  id: number
  country: string
  name: string
  server: string
  dlURL: string
  ulURL: string
  pingT: number
  pingURL: string
  getIpURL: string
}

// TODO no export outside
export type TestStatusInfo = {
  testState: -1 | 0 | 1 | 2 | 3 | 4 | 5
  dlStatus: number | 'Fail' // Mbps/Mibps
  ulStatus: number
  pingStatus: string
  clientIp: string
  serverHostName: string
  jitterStatus: string
  dlProgress: 0 | 1
  ulProgress: 0 | 1
  pingProgress: 0 | 1
  testId: string | null
}

export enum ServerSelectorStrategy {
  LocateClient,
  SelectAny,
}

export type ServerSelector =
  | {
      strategy: ServerSelectorStrategy.LocateClient
      myInfoUrl: string
      defaultCountry: string
    }
  | {
      strategy: ServerSelectorStrategy.SelectAny
    }
