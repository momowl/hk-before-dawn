import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const mobile = process.argv.includes('phone')
  const p = await browser.newPage({
    viewport: mobile ? { width: 393, height: 852 } : { width: 1440, height: 900 },
    hasTouch: mobile,
  })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 1200))
      errors.push(m.text())
    }
  })
  const address = process.env.WH_URL || pathToFileURL('dist/Whampoa-Garden.html').href
  await p.goto(address)
  await p.waitForSelector('body[data-ready]', { state: 'attached', timeout: 65000 })
  await p.waitForTimeout(450)
  async function shot(id) {
    await p.waitForTimeout(240)
    await p.screenshot({ path: '.cache/wh-' + id + '.jpg', quality: 92 })
  }
  await shot(mobile ? 'phone' : 'ui')
  console.log(await p.title(), await p.locator('#shots').innerText())
  assert.equal(await p.locator('#shots button').count(), 9)
  for (const key of process.argv.slice(2)) {
    if (key === 'phone') continue
    if (key === 'motion') {
      if (await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))
        await p.keyboard.press('p')
      await p.keyboard.press('6')
      await p.keyboard.press('p')
      const pause = p.locator('button[title="P"]')
      assert.equal(await pause.innerText(), '啟動光牆')
      await p.waitForTimeout(180)
      const still = await p.screenshot()
      await p.waitForTimeout(280)
      assert(still.equals(await p.screenshot()), 'Paused sign must remain still')
      await pause.click()
      assert.equal(await pause.innerText(), '暫停光牆')
      const a = await p.screenshot()
      await p.waitForTimeout(570)
      assert(!a.equals(await p.screenshot()), 'Sign must turn without camera input')
    } else if (key === 'export') {
      const download = p.waitForEvent('download', { timeout: 120000 })
      await p.click('#export')
      await (await download).saveAs('exports/Whampoa-Garden.glb')
    } else if (key === 'travel') {
      await p.click('#restart')
      await shot('steps')
      await p.keyboard.down('w')
      await p.waitForTimeout(1100)
      await p.keyboard.up('w')
      await p.click('#light')
      await shot('blue')
      await p.click('#light')
      await p.click('#district')
      await p.waitForSelector('body[data-ready]', { state: 'attached', timeout: 65000 })
      assert.match(await p.title(), /美安街/)
      await shot('original')
      await p.click('#district')
      await p.waitForSelector('body[data-ready]', { state: 'attached', timeout: 65000 })
      assert.match(await p.title(), /黃埔花園/)
    } else {
      await p
        .locator('#shots button')
        .nth(Number(key) - 1)
        .click()
      await p.click('#hide')
      await shot(key + (mobile ? '-mobile' : ''))
      await p.keyboard.press('h')
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
