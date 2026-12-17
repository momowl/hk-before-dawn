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
  assert.equal(await angles.count(), 17)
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
    'entry',
    'door',
    'wing',
    'hands',
    'man',
    'figure',
    'artist',
  ].entries()) {
    const b = angles.nth(i)
    if (mobile) await b.tap()
    else await b.click()
    await snap(name)
    console.log(name)
  }
  if (process.argv.includes('cast')) {
    await step('看雙手')
    await step('翻看掌心')
    await p.waitForTimeout(1460)
    await snap('palms')
    await step('翻看手背')
    await tap('#alternate')
    await tap('#angles button:nth-child(7)')
    await tap('#alternate')
    await step('看全身')
    assert.equal(await p.locator('#turn').textContent(), '轉 90°')
    await tap('#turn')
    await p.waitForTimeout(720)
    await snap('standing-side')
    await step('看近景')
    await snap('head-side')
    await p.keyboard.down('ArrowRight')
    await p.waitForTimeout(490)
    await p.keyboard.up('ArrowRight')
    await snap('profile')
    await tap('#alternate')
    assert.equal(await p.locator('body').getAttribute('data-zone'), 'room')
    console.log('Hand poses and both character views OK')
  }
  await tap('#angles button:nth-child(12)')
  if (process.argv.includes('manual')) {
    // Walking must cross an open threshold in both directions. A closed leaf
    // must stop the same input. Click the actual meshes, independently of E.
    const zone = async (name) => p.waitForFunction((z) => document.body.dataset.zone === z, name)
    const walkTo = async (key, name) => {
      await p.keyboard.down(key)
      try {
        await zone(name)
      } finally {
        await p.keyboard.up(key)
      }
    }
    const waitAction = async (label) =>
      p.waitForFunction((t) => {
        const v = document.querySelector('#verb')
        return !v.disabled && v.textContent === t
      }, label)
    await p.mouse.click(610, 380)
    await waitAction('穿過房門')
    await walkTo('w', 'corridor')
    await walkTo('s', 'room')
    await waitAction('穿過房門')
    await p.keyboard.press('c')
    await waitAction('開房門')
    await p.keyboard.down('w')
    await p.waitForTimeout(990)
    await p.keyboard.up('w')
    assert.equal(await p.locator('body').getAttribute('data-zone'), 'room')
    await angles.nth(10).click()
    await waitAction('開旅館門')
    await p.mouse.click(572, 467)
    await waitAction('回到大堂')
    await walkTo('w', 'hall')
    await walkTo('s', 'street')
    await waitAction('回到大堂')
    await tap('#shut')
    await waitAction('開旅館門')
    await p.keyboard.down('w')
    await p.waitForTimeout(1210)
    await p.keyboard.up('w')
    assert.equal(await p.locator('body').getAttribute('data-zone'), 'street')
    await angles.nth(11).click()
    console.log('Manual bedroom and hotel crossings, click targets and closed-door collisions OK')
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
      if (process.argv.includes('tour')) {
        const choice = async (label) => {
          await p.waitForFunction((text) => {
            const b = document.querySelector('#alternate')
            return !b.hidden && !b.disabled && b.textContent === text
          }, label)
          await tap('#alternate')
        }
        await choice('沿走廊看看')
        await p.waitForFunction(
          () => document.querySelector('#verb:enabled')?.textContent === '去 507 房門',
        )
        assert.equal(await p.locator('body').getAttribute('data-zone'), 'corridor')
        await snap('guestrooms')
        if (process.argv.includes('manual')) {
          await p.keyboard.down('w')
          await p.waitForFunction(() => document.querySelector('#place').textContent.includes('已入住'))
          await p.keyboard.up('w')
          await snap('occupied')
          assert.equal(await p.locator('body').getAttribute('data-zone'), 'corridor')
        }
        await choice('去防火門')
        console.log('Fifth floor guest wing and return OK')
      }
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
    await step('進入大堂')
    await step('開旅館門', 'lobby')
    await step('走到美安街', 'gate')
    const wait = async (label) =>
      p.waitForFunction((t) => {
        const v = document.querySelector('#verb')
        return !v.disabled && v.textContent === t
      }, label)
    await wait('回到大堂')
    await snap('finish')
    await tap('#shut')
    await wait('開旅館門')
    await snap('return')
    await tap('#outside')
    await p.waitForSelector('#restart')
    await tap('#restart')
    await step('開旅館門')
    await step('回到大堂')
    await wait('進入樓梯')
    if (mobile) await tap('#shut')
    else await p.keyboard.press('c')
    await step('開大堂門')
    await step('進入樓梯')
    await step('自動上樓')
    if (!process.argv.includes('full')) await tap('#fast')
    else
      for (let i = 1; i <= 5; i++) {
        await p.waitForFunction(
          (n) => document.querySelector('#place').textContent.includes(n + ' / F'),
          i,
        )
        console.log('Ascending ' + i + 'F')
      }
    const direct = process.argv.includes('direct')
    if (!direct) {
      await wait('回五樓走廊')
      await tap('#shut')
    }
    await step('開防火門')
    await step('回五樓走廊', 'back')
    if (!direct) {
      await wait('返回 507')
      await tap('#shut')
    }
    await step('開房門', 'closed507')
    await step('返回 507')
    await wait('去房門')
    assert.equal(await p.locator('body').getAttribute('data-zone'), 'room')
    await snap('back507')
    assert.deepEqual(errors, [])
    console.log('Completed')
  }
} finally {
  await browser.close()
}
