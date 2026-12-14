// Rasterize the original vector mark; no external imagery, fonts, or network needed.
import { chromium } from 'playwright'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const directory = new URL('../public/', import.meta.url)
const svg = await readFile(new URL('favicon.svg', directory), 'utf8')
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
try {
  await mkdir(new URL('icons/', directory), { recursive: true })
  for (const size of [32, 180, 192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
    await page.setContent(`<style>html,body{margin:0;background:#ffd43b}svg{display:block;width:100vw;height:100vh}</style>${svg}`)
    const png = await page.screenshot()
    await writeFile(new URL(size === 180 ? 'apple-touch-icon.png' : `icons/icon-${size}.png`, directory), png)
    if (size === 180) await writeFile(new URL('apple-touch-icon-precomposed.png', directory), png)
    if (size === 512) await writeFile(new URL('icons/icon-maskable-512.png', directory), png)
    if (size === 32) {
      const header = Buffer.alloc(22)
      header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4)
      header[6] = 32; header[7] = 32
      header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12)
      header.writeUInt32LE(png.length, 14); header.writeUInt32LE(22, 18)
      await writeFile(new URL('favicon.ico', directory), Buffer.concat([header, png]))
    }
    await page.close()
  }
} finally { await browser.close() }
console.log('Wahala icons rendered: opaque 32, 180, 192 and 512px PNGs + ICO.')
