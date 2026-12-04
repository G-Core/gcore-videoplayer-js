import { reportError } from '@gcorevideo/utils'

import type { Server, TestStatusInfo } from './types.js'

type EndHandler = (success: boolean) => void

type UpdateHandler = (data: TestStatusInfo) => void

// const T = 'plugins.clappr_nerd_stats.speedtest.Speedtest';

export class Speedtest {
  private serverList: Server[] = []

  private state = 0

  onend: EndHandler | null = null

  onupdate: UpdateHandler | null = null

  getState() {
    return this.state
  }

  private checkServerDefinition(server: Server) {
    try {
      if (typeof server.name !== 'string') {
        throw 'Name string missing from server definition (name)'
      }
      if (typeof server.server !== 'string') {
        throw 'Server address string missing from server definition (server)'
      }
      if (server.server.charAt(server.server.length - 1) !== '/') {
        server.server += '/'
      }
      if (server.server.indexOf('//') === 0) {
        server.server = location.protocol + server.server
      }
      if (typeof server.dlURL !== 'string') {
        throw 'Download URL string missing from server definition (dlURL)'
      }
      if (typeof server.ulURL !== 'string') {
        throw 'Upload URL string missing from server definition (ulURL)'
      }
      if (typeof server.pingURL !== 'string') {
        throw 'Ping URL string missing from server definition (pingURL)'
      }
      if (typeof server.getIpURL !== 'string') {
        throw 'GetIP URL string missing from server definition (getIpURL)'
      }
    } catch (error) {
      reportError(error)
      throw 'Invalid server definition'
    }
  }

  addTestPoint(server: Server) {
    this.checkServerDefinition(server)
    this.serverList.push(server)
  }

  addTestPoints(list: Server[]) {
    for (const server of list) {
      this.addTestPoint(server)
    }
  }

  setSelectedServer(server: Server) {
    this.checkServerDefinition(server)
    if (this.state === 3) {
      throw "You can't select a server while the test is running"
    }
    this.state = 2
  }

  start() {
    setTimeout(() => {
      if (this.onend) {
        this.onend(true)
      }
    }, 3000)
  }

  abort() {
  }
}
