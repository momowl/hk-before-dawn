import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
mkdirSync('.cache', { recursive: true })
import { chromium } from 'playwright-core'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', console.error)
  page.on('console', (m) => console.log(m.text().slice(0, 2000)))
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(
    process.env.LIVE
      ? 'http://127.0.0.1:5173/'
      : pathToFileURL('dist/Mei-On-Street.html').href + '?check',
  )
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  if (!process.env.LIVE) {
    const report = JSON.parse(await page.locator('body').getAttribute('data-sight'))
    console.log(report)
    assert.equal(report.clear, 9)
  }
  async function snap(name) {
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
    )
    await page.screenshot({ path: '.cache/' + name + '.jpg', quality: 93 })
  }
  await snap('ui')
  await page.keyboard.press('h')
  for (const key of process.argv.slice(2)) {
    if (key === 'glb') {
      await page.keyboard.press('h')
      const result = page.waitForEvent('download', { timeout: 120000 })
      await page.locator('#export').click()
      await (await result).saveAs('.cache/Mei-On-Street.glb')
      await page.keyboard.press('h')
    } else {
      await page.keyboard.press(key)
      await snap('view' + key)
    }
  }
  await page.keyboard.press('1')
  await page.keyboard.press('f')
  const before = await page.screenshot()
  await page.keyboard.down('w')
  await page.waitForTimeout(550)
  await page.keyboard.up('w')
  assert(!(await page.screenshot()).equals(before), 'camera did not move')
  assert.deepEqual(errors, [])
  console.log('Movement and WebGL checks passed')
} finally {
  await browser.close()
}
