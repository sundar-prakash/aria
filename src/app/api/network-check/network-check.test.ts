import { describe, it, expect } from 'vitest'
import { GET } from './route'

describe('GET /api/network-check Route Handler', () => {
  it('should return 200 with a ping message when ?ping=true is passed', async () => {
    const request = new Request('http://localhost/api/network-check?ping=true', {
      method: 'GET',
    })
    const response = await GET(request)
    expect(response.status).toBe(200)

    const headers = response.headers
    expect(headers.get('Cache-Control')).toBe('no-store, no-cache, must-revalidate, proxy-revalidate')
    expect(headers.get('Pragma')).toBe('no-cache')
    expect(headers.get('Expires')).toBe('0')

    const json = await response.json()
    expect(json).toEqual({ ping: 'pong' })
  })

  it('should return 200 with a 250KB payload when ping parameter is absent', async () => {
    const request = new Request('http://localhost/api/network-check', {
      method: 'GET',
    })
    const response = await GET(request)
    expect(response.status).toBe(200)

    const headers = response.headers
    expect(headers.get('Cache-Control')).toBe('no-store, no-cache, must-revalidate, proxy-revalidate')
    expect(headers.get('Content-Type')).toBe('application/octet-stream')

    const data = await response.text()
    expect(data.length).toBe(250 * 1024)
    expect(data).toBe('x'.repeat(250 * 1024))
  })
})
