import { expect, test, type Locator, type Page } from '@playwright/test'

const rootSelector = '#editor > .milkdown'
const editorSelector = `${rootSelector} .ProseMirror`

async function root(page: Page): Promise<Locator> {
  const locator = page.locator(rootSelector)
  await expect(locator).toBeVisible()
  return locator
}

async function switchMode(page: Page, mode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr') {
  await page.locator(`[data-mode="${mode}"]`).click()
  await expect(page.locator(rootSelector)).toHaveAttribute('data-writing-mode', mode)
  await page.waitForTimeout(50)
}

async function logicalProgress(page: Page, mode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr') {
  return page.locator(rootSelector).evaluate((element, writingMode) => {
    const root = element as HTMLElement
    const range = writingMode === 'horizontal-tb'
      ? root.scrollHeight - root.clientHeight
      : root.scrollWidth - root.clientWidth
    if (range <= 0) throw new Error('Test document must overflow in every writing mode')
    const position = writingMode === 'horizontal-tb' ? root.scrollTop : root.scrollLeft
    return writingMode === 'vertical-rl'
      ? Math.max(0, Math.min(1, -position / range))
      : Math.max(0, Math.min(1, position / range))
  }, mode)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await root(page)
})

test('uses Milkdown’s resolved selector root and preserves the editor DOM on mode changes', async ({ page }) => {
  const editor = page.locator(editorSelector)
  const content = await editor.textContent()
  const initialNode = await editor.evaluate((element) => {
    element.setAttribute('data-browser-regression-node', 'preserved')
    return element.textContent
  })

  for (const mode of ['horizontal-tb', 'vertical-lr', 'vertical-rl'] as const) {
    await switchMode(page, mode)
    await expect(editor).toHaveAttribute('data-browser-regression-node', 'preserved')
    expect(await editor.textContent()).toBe(content)
    await expect(page.locator(rootSelector)).toHaveClass(/milkdown-vertical-writing/)
    await expect(page.locator(rootSelector)).toHaveCSS('writing-mode', mode)
  }

  expect(initialNode).toBe(content)
})

test('applies and removes the public line-length setting', async ({ page }) => {
  const container = await root(page)
  const checkbox = page.locator('#line-length-enabled')
  const input = page.locator('#line-length')

  await expect(checkbox).not.toBeChecked()
  await expect(input).toBeDisabled()
  await checkbox.check()
  await input.fill('20')
  await input.dispatchEvent('change')
  await expect(container).toHaveAttribute('data-line-length', '20')

  await checkbox.uncheck()
  await expect(container).not.toHaveAttribute('data-line-length')
})

for (const mode of ['vertical-rl', 'vertical-lr'] as const) {
  test(`preserves logical scroll progress from ${mode} to horizontal writing`, async ({ page }) => {
    await switchMode(page, mode)
    const container = await root(page)
    await container.evaluate((element, writingMode) => {
      const root = element as HTMLElement
      const range = root.scrollWidth - root.clientWidth
      if (range <= 0) throw new Error('Test document must overflow horizontally in vertical writing')
      root.scrollLeft = (writingMode === 'vertical-rl' ? -1 : 1) * range * 0.3
    }, mode)
    expect(await logicalProgress(page, mode)).toBeCloseTo(0.3, 1)

    await switchMode(page, 'horizontal-tb')
    expect(await logicalProgress(page, 'horizontal-tb')).toBeCloseTo(0.3, 1)
  })

  test(`maps a vertical wheel gesture onto ${mode} reading progress`, async ({ page }) => {
    await switchMode(page, mode)
    const container = await root(page)
    await container.evaluate((element) => {
      const root = element as HTMLElement
      root.scrollLeft = 0
      if (root.scrollWidth <= root.clientWidth) throw new Error('Test document must overflow horizontally')
    })
    const before = await logicalProgress(page, mode)
    await container.dispatchEvent('wheel', { deltaMode: 0, deltaX: 0, deltaY: 160 })
    expect(await logicalProgress(page, mode)).toBeGreaterThan(before)
  })
}
