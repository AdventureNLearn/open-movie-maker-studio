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

test('sample CUTS.csv shows plate status, frame totals, and engine check command', async ({ page }) => {
  await page.goto('/')
  await navTo(page, 'Projects')
  await page.getByLabel('Project name').fill('E2E Cuts')
  await page.getByLabel('Project name').press('Enter')

  await navTo(page, 'Timeline')
  await page.getByRole('button', { name: 'Load sample CUTS.csv' }).click()
  await expect(page.getByRole('region', { name: 'Cut-by-cut status' })).toBeVisible()
  await expect(page.getByRole('cell', { name: 'CUT-01', exact: true })).toBeVisible()
  await expect(page.getByText('Missing plate', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Cut manifest totals').getByText('360')).toBeVisible()

  await navTo(page, 'Render Studio')
  await expect(page.getByText(/python3 \{engineRoot\}\/scripts\/build_episode\.py/).first()).toBeVisible()
  await expect(page.getByText(/--dry-run/).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Rendering companion not connected' })).toBeDisabled()

  await navTo(page, 'Quality Control')
  await expect(page.getByText('1 missing plate')).toBeVisible()
  await expect(page.getByText('Engine assembly / check')).toBeVisible()
})
