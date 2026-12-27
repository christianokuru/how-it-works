// Serves the finished static site for tests and local checks, the way a static host does.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, sep } from 'node:path'

const root = join(import.meta.dirname, '..', '.output', 'public')
const port = Number(process.argv[2] ?? 4173)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
}

const isFile = path => existsSync(path) && statSync(path).isFile()

createServer((request, response) => {
  const path = normalize(join(root, decodeURIComponent(new URL(request.url, 'http://localhost').pathname)))
  const inside = path === root || path === root + sep || path.startsWith(root + sep)
  const file = inside && [path, join(path, 'index.html')].find(isFile)
  const served = file || join(root, '404.html')
  response.writeHead(file ? 200 : 404, { 'Content-Type': types[extname(served)] ?? 'application/octet-stream' })
  createReadStream(served).pipe(response)
}).listen(port, () => console.log(`http://localhost:${port}`))
