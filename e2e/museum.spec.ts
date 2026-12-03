import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('les actions principales restent visibles après les animations', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')

  const enter = page.getByRole('button', { name: 'Entrer dans le musée' })
  const tour = page.locator('[data-hero="cta"]').filter({ hasText: 'Visite guidée' })
  await expect(enter).toHaveCSS('opacity', '1')
  await expect(tour).toHaveCSS('opacity', '1')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Réussites')
  expect(errors).toEqual([])
})

test('l’accueil ne passe pas sous l’en-tête à 1280×720', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const header = await page.locator('header').first().boundingBox()
  const overline = await page.locator('[data-hero="overline"]').boundingBox()
  expect(header).not.toBeNull()
  expect(overline).not.toBeNull()
  expect(overline!.y).toBeGreaterThanOrEqual(header!.y + header!.height)
})

test('la visite guidée se pilote et se ferme au clavier', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('[data-hero="cta"]').filter({ hasText: 'Visite guidée' }).click()

  const dialog = page.getByRole('dialog', { name: /étape 1 sur 6/ })
  await expect(dialog).toBeFocused()
  await dialog.getByRole('button', { name: 'Pause' }).click()
  await expect(dialog.getByRole('button', { name: 'Reprendre' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Suivant' }).click()
  await expect(page.getByRole('dialog', { name: /étape 2 sur 6/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('le lien d’évitement est le premier arrêt clavier', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Aller directement à la frise' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#frise$/)
})

test('la page d’accueil ne présente aucune violation WCAG automatisée', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  const violations = result.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => ({ target: node.target, failure: node.failureSummary })),
  }))
  expect(violations).toEqual([])
})

test.describe('mobile et mouvement réduit', () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

  test('le contenu reste dans l’écran et la frise devient verticale', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#frise ol')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Entrer dans le musée' })).toHaveCSS('opacity', '1')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
})
