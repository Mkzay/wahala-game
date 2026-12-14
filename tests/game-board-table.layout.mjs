// Visual fixtures only: no sockets, game state writes, or simulated rule outcomes.
// Run with a local Vite server: node tests/game-board-table.layout.mjs
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const origin = process.env.WAHALA_LAYOUT_URL || 'http://127.0.0.1:5174'
const output = new URL('./artifacts/table/', import.meta.url)
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true })
try {
  for (const [name, width, height, spectator] of [
    ['phone', 390, 844, false], ['tablet-portrait', 820, 1180, false],
    ['short-laptop', 1024, 600, false], ['spectator-desktop', 1440, 900, true],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true })
    const page = await context.newPage()
    await page.goto(origin + '/auth')
    await page.evaluate(async ({ spectator }) => {
      const { default: { createElement: h } } = await import('/node_modules/.vite/deps/react.js')
      const { default: { createRoot } } = await import('/node_modules/.vite/deps/react-dom_client.js')
      const { GameBoardTable } = await import('/src/components/game/GameBoardTable.tsx')
      const { GameCard } = await import('/src/components/game/GameCard.tsx')
      const { AbilitiesPanel } = await import('/src/components/game/AbilitiesPanel.tsx')
      document.getElementById('root').style.display = 'none'
      localStorage.setItem('wahala-sound', 'off')
      const host = document.createElement('div')
      document.body.append(host)
      const players = ['Striker', 'Host', 'Mastermind', 'Wall'].map((username, i) => ({
        userId: `p${i}`, username, cardCount: 5, status: 'active', class: username.toLowerCase(),
        previousClass: null, abilityUsed: false, activeShield: false, comboBoostActive: false,
        cardValueSum: 20, cumulativeScore: 0,
      }))
      const cards = Array.from({ length: 12 }, (_, i) => ({ id: `c${i}`, suit: 'circle', value: i + 1 }))
      createRoot(host).render(h('main', { className: 'match-view' + (spectator ? ' watching' : '') },
        h('header', { className: 'match-hud' },
          h('button', { className: 'mh-btn' }, '←'), h('span', { className: 'mh-logo' }, 'WAHALA!'),
          h('span', { className: 'connection-status', 'data-connected': 'false' }, 'Reconnecting'),
          h('b', null, 'Round 1/3'), h('button', { className: 'mh-btn activity-button' }, 'Log'),
          h('button', { className: 'mh-btn' }, '?')),
        h('div', { className: 'stage' },
          h(GameBoardTable, { latest: 'Striker played circle 5', penalty: 0, players,
            currentTurnPlayerId: 'p0', localUserId: spectator ? 'observer' : 'p0',
            activeCard: cards[4], marketCount: 40, reactionWindowEndsAtMs: null,
            onDrawCard() {}, onReactionResponse() {}, isSpectator: spectator }),
          h('aside', { className: 'journal' }, h('h2', null, 'Move log'),
            h('ol', null, h('li', null, 'Striker played circle 5')),
            spectator ? h('footer', null, 'Watching live') : h(AbilitiesPanel, {
              classNameType: 'mastermind', abilityUsed: true, isMyTurn: true, onActivateAbility() {},
            })),
          !spectator && h('section', { className: 'rack' },
            h('div', null, h('strong', null, 'Striker'), 'Your hand · 12'),
            h('div', { className: 'hand' }, cards.map(card => h(GameCard, { key: card.id, card, size: 'sm' }))),
            h('div', null, h('small', null, 'Select a card or draw one'))))))
    }, { spectator })
    await page.locator('.pitch').waitFor()
    await page.evaluate(() => document.fonts.ready)
    const metrics = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect().toJSON()
      return { overflow: document.documentElement.scrollWidth > innerWidth, piles: rect('.piles'),
        signal: rect('.signal'), hand: document.querySelector('.hand') && rect('.hand') }
    })
    assert.equal(metrics.overflow, false, `${name}: page horizontal overflow`)
    assert.ok(metrics.piles.bottom < metrics.signal.top, `${name}: ribbon overlaps pile labels`)
    if (!spectator) {
      assert.ok(metrics.hand.bottom <= height, `${name}: hand outside viewport`)
      if (width < 960) {
        const hand = page.locator('.hand')
        const box = await hand.boundingBox()
        const cdp = await context.newCDPSession(page)
        const y = box.y + box.height / 2
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width - 20, y }] })
        for (let x = box.x + box.width - 40; x > box.x + 20; x -= 30) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        assert.ok(await hand.evaluate(el => el.scrollLeft > 0), `${name}: touch did not scroll hand`)
      }
    }
    await page.screenshot({ path: new URL(`${name}.png`, output).pathname.replace(/^\/(.:\/)/, '$1'), fullPage: true })
    if (name === 'short-laptop') {
      await page.getByRole('button', { name: /mastermind powers/i }).click()
      const close = await page.getByRole('button', { name: 'Close powers' }).boundingBox()
      assert.equal(close.width, 44)
      assert.equal(close.height, 44)
      await page.screenshot({ path: new URL('power-dialog.png', output).pathname.replace(/^\/(.:\/)/, '$1'), fullPage: true })
    }
    if (name === 'tablet-portrait') {
      const before = await page.locator('.stage').boundingBox()
      await page.evaluate(() => {
        const panel = document.createElement('section')
        panel.className = 'revealed-hands'
        panel.innerHTML = '<h2>Revealed hands</h2>' + '<div class="revealed-hand">Opponent cards shared with you</div>'.repeat(20)
        document.querySelector('.match-view').append(panel)
      })
      const after = await page.locator('.stage').boundingBox()
      assert.deepEqual(after, before, 'revealed hands must not resize the stage')
      const panel = await page.locator('.revealed-hands').boundingBox()
      assert.ok(panel.height <= 320 && panel.y + panel.height <= height, 'revealed hands must remain bounded')
    }
    console.log(`${name}: layout checks passed`)
    await context.close()
  }
} finally {
  await browser.close()
}
