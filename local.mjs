// Run the packaged edition on loopback without exposing any other files.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import handler from './api/provider.js'

const home = 'http://127.0.0.1:48371'
const content = readFileSync(new URL('./Prism.html', import.meta.url))
const server = createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Frame-Options', 'DENY')
  if (req.headers.host !== new URL(home).host) return res.writeHead(403).end()
  if (req.method === 'GET' && req.url === '/') {
    return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(content)
  }
  if (req.url === '/api/provider' && req.headers.origin === home) return handler(req, res)
  res.writeHead(404).end()
})
server.on('error', err => {
  console.error('Cannot start Prism. Close any other copy and retry.', err.message)
  process.exitCode = 1
})
server.listen(48371, '127.0.0.1', () => console.log('Open', home, 'in your browser. Press Ctrl+C to stop.'))
