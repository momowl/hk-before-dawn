import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('.cache', { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const mobile = process.argv.includes('mobile')
try {
  const p = await browser.newPage(
    mobile
      ? { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } }
      : { viewport: { width: 1220, height: 760 } },
  )
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.log(m.text().slice(0, 1200))
    }
  })
  await p.goto(process.env.STORY_URL || pathToFileURL('dist/Mei-On-Street.html').href)
  p.setDefaultTimeout(65000)
  await p.waitForSelector('body[data-ready]', { state: 'attached' })
  async function snap(label) {
    await p.waitForTimeout(140)
    await p.screenshot({
      path: '.cache/' + (mobile ? 'phone-' : 'story-') + label + '.jpg',
      quality: 91,
    })
  }
  const tap = async (selector) => (mobile ? p.locator(selector).tap() : p.locator(selector).click())
  const step = async (expect, name) => {
    await p.waitForFunction(
      (t) =>
        document.querySelector('#verb').textContent === t && !document.querySelector('#verb').disabled,
      expect,
    )
    console.log(expect)
    if (name) await snap(name)
    await tap('#verb')
  }
  const angles = p.locator('#angles button')
  assert.equal(await angles.count(), 11)
  for (const [i, name] of [
    'room',
    'desk',
    'tools',
    'case',
    'bed',
    'bag',
    'window',
    'twin',
    'stairs',
    'turn',
    'door',
  ].entries()) {
    const b = angles.nth(i)
    if (mobile) await b.tap()
    else await b.click()
    await snap(name)
    console.log(name)
  }
  if (process.argv.includes('review')) {
    assert.deepEqual(errors, [])
  } else {
    if (process.argv.includes('direct')) {
      await tap('#angles button:nth-child(9)')
      await snap('direct')
    } else {
      await step('開房門')
      await step('穿過房門', 'open')
      await step('開防火門', 'corridor')
      await step('進入樓梯')
    }
    if (process.argv.includes('walk')) {
      // Walk one full switchback using the actual WASD handler, then hand off.
      await p.waitForFunction(
        () =>
          document.querySelector('#verb').textContent === '自動下樓' &&
          !document.querySelector('#verb').disabled,
      )
      const hold = async (key, seconds) => {
        await p.keyboard.down(key)
        await p.evaluate(
          (duration) =>
            new Promise((resolve) => {
              let prev = performance.now()
              function tick(now) {
                duration -= Math.min(0.075, (now - prev) / 1000)
                prev = now
                if (duration > 0) requestAnimationFrame(tick)
                else resolve()
              }
              requestAnimationFrame(tick)
            }),
          seconds,
        )
        await p.keyboard.up(key)
      }
      await hold('w', 2.16)
      await hold('d', 0.71)
      await hold('s', 1.85)
      assert.match(await p.locator('#place').textContent(), /4 \/ F/)
      console.log('First floor transition with WASD OK')
    }
    if (process.argv.includes('run')) {
      await tap('#dash')
      assert.equal(await p.locator('#dash').getAttribute('aria-pressed'), 'true')
    }
    await step('自動下樓', 'stair')
    if (!process.argv.includes('full')) await tap('#fast')
    else
      for (let i = process.argv.includes('walk') ? 3 : 4; i > 0; i--) {
        await p.waitForFunction(
          (n) => document.querySelector('#place').textContent.includes(n + ' / F'),
          i,
        )
        console.log('Landing ' + i + 'F')
        await snap('landing' + i)
      }
    await step('開大堂門', 'ground')
    await step('走到美安街', 'lobby')
    await p.waitForSelector('#restart')
    assert.deepEqual(errors, [])
    await snap('finish')
    console.log('Completed')
  }
} finally {
  await browser.close()
}
