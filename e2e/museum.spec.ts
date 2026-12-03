import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

async function openMuseum(page: Page, mode: 'classic' | 'immersive' = 'classic') {
  await page.goto('/')
  const doors = page.getByRole('button', { name: 'Ouvrir les portes' })
  if (await doors.count()) await doors.click()
  if (mode === 'classic') {
    await expect(page.getByRole('region', { name: 'Grand hall du musée' })).toBeVisible()
  } else {
    await expect(page.getByRole('img', { name: /Musée en trois dimensions/ })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Réussites')
  }
}

test('le site classique reste complet lorsque WebGL est indisponible', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  await expect(page.getByRole('dialog', { name: 'Entrée du musée' })).toBeVisible()
  await page.getByRole('button', { name: 'Passer l’introduction' }).click()
  await expect(page.getByRole('region', { name: 'Grand hall du musée' })).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Entrée du musée' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Salle des Solidarités' })).toBeVisible()
})

test('la visite immersive démarre, se met en pause et reste sans erreur', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await openMuseum(page, 'immersive')

  const tour = page.getByRole('button', { name: 'Visite guidée' })
  await expect(tour).toBeVisible()
  await expect(page.locator('header').getByRole('button', { name: 'Revoir les portes' })).toBeVisible()
  await tour.click()
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
  await page.mouse.wheel(0, 160)
  await expect(page.getByRole('button', { name: 'Visite guidée' })).toBeVisible()
  expect(errors).toEqual([])
})

test('l’accueil ne passe pas sous l’en-tête à 1280×720', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openMuseum(page)
  const header = await page.locator('header').first().boundingBox()
  const overline = await page.locator('[data-hall="overline"]').boundingBox()
  expect(header).not.toBeNull()
  expect(overline).not.toBeNull()
  expect(overline!.y).toBeGreaterThanOrEqual(header!.y + header!.height)
})

test('la visite guidée se pilote et se ferme au clavier', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openMuseum(page)
  await page.locator('[data-hall="cta"]').filter({ hasText: 'Visite guidée' }).click()

  const dialog = page.getByRole('dialog', { name: /étape 1 sur 6/ })
  await expect(dialog).toBeFocused()
  await dialog.getByRole('button', { name: 'Pause' }).click()
  await expect(dialog.getByRole('button', { name: 'Reprendre' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Suivant' }).click()
  await expect(page.getByRole('dialog', { name: /étape 2 sur 6/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: /étape/ })).toHaveCount(0)
})

test('le lien d’évitement est le premier arrêt clavier', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Aller directement au musée' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#frise$/)
})

test('la page d’accueil ne présente aucune violation WCAG automatisée', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openMuseum(page)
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

  test('le contenu reste dans l’écran, la frise verticale et le défilement libre', async ({ page }) => {
    await openMuseum(page)
    await expect(page.locator('#frise ol').first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Commencer la visite' })).toHaveCSS('opacity', '1')
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')

    await page.locator('#salles').scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
})
