import { expect, test, type Page } from '@playwright/test'

async function navTo(page: Page, label: string) {
  const menu = page.getByRole('button', { name: 'Open navigation' })
  if (await menu.isVisible()) {
    await menu.click()
  }
  await page.getByRole('navigation').getByRole('link', { name: label }).click()
  const overlay = page.getByRole('button', { name: 'Close navigation' })
  if (await overlay.isVisible()) {
    await overlay.click()
  }
}

test('create project, set FPS, reload preserves metadata', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Open Movie Maker Studio', { exact: true })).toBeVisible()

  await navTo(page, 'Projects')
  await page.getByLabel('Project name').fill('E2E Neutral Project')
  await page.getByLabel('Project name').press('Enter')
  await expect(page.getByRole('region', { name: 'Projects', exact: true }).getByText('E2E Neutral Project')).toBeVisible()

  await navTo(page, 'Render Studio')
  await page.getByRole('button', { name: '200', exact: true }).click()
  await expect(page.getByText('Render settings saved', { exact: true })).toBeVisible()

  await page.reload()
  await navTo(page, 'Render Studio')
  await expect(page.getByLabel('Exact output FPS')).toHaveValue('200')
})

test('mobile navigation opens drawer', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile project only')
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await expect(page.getByRole('link', { name: 'Timeline' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Close navigation' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Close navigation' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused()
})