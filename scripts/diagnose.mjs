import { chromium } from 'playwright'

const browser = await chromium.launch()
const errors = []
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
desktop.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
desktop.on('pageerror', (error) => errors.push(String(error)))
await desktop.goto('http://localhost:5199', { waitUntil: 'networkidle' })
await desktop.waitForTimeout(5000)
const desktopReport = await desktop.evaluate(() => ({
  viewport: [window.innerWidth, window.innerHeight],
  overflow: document.documentElement.scrollWidth - window.innerWidth,
  ctas: [...document.querySelectorAll('[data-hero="cta"]')].map((element) => {
    const style = getComputedStyle(element)
    const rect = element.getBoundingClientRect()
    return { text: element.textContent?.trim(), opacity: style.opacity, visibility: style.visibility, rect: [rect.x, rect.y, rect.width, rect.height] }
  }),
  prologue: (() => {
    const element = document.querySelector('#prologue')
    if (!element) return null
    const rect = element.getBoundingClientRect()
    return [rect.top, rect.height]
  })(),
}))
await desktop.screenshot({ path: 'shots/diagnostic-hero.png' })
await desktop.evaluate(() => document.querySelector('#prologue')?.scrollIntoView({ block: 'start' }))
await desktop.waitForTimeout(1500)
await desktop.screenshot({ path: 'shots/diagnostic-prologue.png' })
const prologueHeading = await desktop.locator('#prologue h2').boundingBox()

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
await mobile.goto('http://localhost:5199', { waitUntil: 'networkidle' })
await mobile.waitForTimeout(1000)
const mobileReport = await mobile.evaluate(() => ({
  viewport: [window.innerWidth, window.innerHeight],
  overflow: document.documentElement.scrollWidth - window.innerWidth,
  buttons: [...document.querySelectorAll('[data-hero="cta"]')].map((element) => {
    const rect = element.getBoundingClientRect()
    return { text: element.textContent?.trim(), rect: [rect.x, rect.y, rect.width, rect.height] }
  }),
}))
await mobile.screenshot({ path: 'shots/diagnostic-mobile.png', fullPage: false })
console.log(JSON.stringify({ desktopReport, prologueHeading, mobileReport, errors }, null, 2))
await browser.close()
