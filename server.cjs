// Family Chess Tutor —— HTTPS 静态服务器
// 用法: node server.js [port]  (默认 443)
const https = require('https')
const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = parseInt(process.argv[2] || '443', 10)
const DIST = path.join(__dirname, 'dist')
const CERT = fs.readFileSync(path.join(__dirname, 'deploy', 'cert.pem'))
const KEY = fs.readFileSync(path.join(__dirname, 'deploy', 'key.pem'))

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

function serve(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0])
  if (urlPath === '/') urlPath = '/index.html'
  // 防目录穿越
  const filePath = path.normalize(path.join(DIST, urlPath))
  if (!filePath.startsWith(DIST)) {
    res.writeHead(403); res.end('Forbidden'); return
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      // SPA 回退到 index.html
      fs.readFile(path.join(DIST, 'index.html'), (e2, html) => {
        if (e2) { res.writeHead(404); res.end('Not Found'); return }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(html)
      })
      return
    }
    const ext = path.extname(filePath).toLowerCase()
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000',
    })
    res.end(data)
  })
}

https.createServer({ key: KEY, cert: CERT }, serve).listen(PORT, () => {
  console.log(`[HTTPS] Family Chess Tutor 已启动: https://0.0.0.0:${PORT}`)
})

// HTTP 80 → 重定向到 HTTPS
http.createServer((req, res) => {
  const host = req.headers.host?.replace(/:\d+$/, '') || 'localhost'
  res.writeHead(301, { Location: `https://${host}:${PORT === 443 ? '' : ':' + PORT}/` })
  res.end()
}).listen(80, () => {
  console.log('[HTTP] 80 端口已监听，自动跳转到 HTTPS')
})
