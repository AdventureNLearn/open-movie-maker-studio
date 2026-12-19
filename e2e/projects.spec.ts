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

async function createProject(page: Page, name: string) {
  await navTo(page, 'Projects')
  await page.getByLabel('Project name').fill(name)
  await page.getByLabel('Project name').press('Enter')
  await expect(page.getByRole('region', { name: 'Projects', exact: true }).getByText(name)).toBeVisible()
}

test('archive then restore a project', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await page.goto('/')
  await createProject(page, 'E2E Archive Me')

  await page.getByRole('button', { name: 'Archive', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Projects', exact: true }).getByText('E2E Archive Me')).toHaveCount(0)

  await page.getByRole('button', { name: /Show archived/ }).click()
  await page.getByRole('button', { name: 'Restore E2E Archive Me' }).click()
  await expect(page.getByRole('region', { name: 'Projects', exact: true }).getByText('E2E Archive Me')).toBeVisible()
})

test('add and remove scene and shot', async ({ page }) => {
  page.on('dialog', (d) => void d.accept())
  await page.goto('/')
  await createProject(page, 'E2E Scenes')

  await navTo(page, 'Scenes & Shots')
  await page.getByLabel('Scene ID').fill('SC99')
  await page.getByRole('button', { name: 'Add scene' }).click()
  await expect(page.getByText('SC99', { exact: false }).first()).toBeVisible()

  await page.getByRole('button', { name: 'Add shot' }).click()
  await expect(page.getByText('SH01').first()).toBeVisible()

  await navTo(page, 'Timeline')
  await expect(page.getByText('duration not set').first()).toBeVisible()

  await navTo(page, 'Scenes & Shots')
  await page.getByRole('button', { name: 'Remove scene' }).click()
  await expect(page.getByText('SC99')).toHaveCount(0)
})

test('render action is disabled without a companion', async ({ page }) => {
  await page.goto('/')
  await createProject(page, 'E2E Render')
  await navTo(page, 'Render Studio')
  await expect(page.getByRole('button', { name: 'Rendering companion not connected' })).toBeDisabled()
})

test('timeline does not overflow the page horizontally', async ({ page }) => {
  await page.goto('/')
  await createProject(page, 'E2E Timeline')
  await navTo(page, 'Timeline')
  await expect(page.getByRole('region', { name: 'Timeline tracks' })).toBeVisible()
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})
