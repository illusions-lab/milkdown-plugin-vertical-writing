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

test('restores root presentation state when the plugin is torn down', async ({ page }) => {
  const container = await root(page)
  await expect(container).toHaveClass(/milkdown-vertical-writing/)
  await expect(container).toHaveAttribute('data-writing-mode', 'vertical-rl')

  const restored = await page.evaluate(async () => {
    const testWindow = window as typeof window & {
      __verticalWritingTestApi?: { destroy: () => Promise<void> }
    }
    const root = document.querySelector<HTMLElement>('#editor > .milkdown')
    if (!root || !testWindow.__verticalWritingTestApi) throw new Error('Test API unavailable')
    await testWindow.__verticalWritingTestApi?.destroy()
    return {
      hasPluginClass: root.classList.contains('milkdown-vertical-writing'),
      writingMode: root.getAttribute('data-writing-mode'),
      lineLength: root.getAttribute('data-line-length'),
      lineLengthProperty: root.style.getPropertyValue('--milkdown-vertical-writing-line-length'),
    }
  })

  expect(restored).toEqual({
    hasPluginClass: false,
    writingMode: null,
    lineLength: null,
    lineLengthProperty: '',
  })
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

  test(`does not intercept a wheel gesture consumable by a nested scroller in ${mode}`, async ({ page }) => {
    await switchMode(page, mode)
    const result = await page.locator(rootSelector).evaluate((element) => {
      const root = element as HTMLElement
      root.scrollLeft = 0
      const nested = document.createElement('div')
      nested.style.cssText = 'overflow-y:auto;height:40px;width:40px;position:absolute;inset:0;'
      nested.innerHTML = '<div style="height:200px">nested content</div>'
      root.append(nested)
      const event = new WheelEvent('wheel', {
        bubbles: true,
        cancelable: true,
        composed: true,
        deltaY: 80,
      })
      nested.dispatchEvent(event)
      const outcome = { defaultPrevented: event.defaultPrevented, rootScrollLeft: root.scrollLeft }
      nested.remove()
      return outcome
    })

    expect(result.defaultPrevented).toBe(false)
    expect(result.rootScrollLeft).toBe(0)
  })
}
