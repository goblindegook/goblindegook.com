import { fireEvent, screen } from '@testing-library/dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { hashClickHandler } from '../../assets/scripts/lib/hash'

beforeEach(() => {
  vi.useFakeTimers()
  document.body.addEventListener('click', hashClickHandler)
  window.history.replaceState({}, '', '/article/')
  document.body.innerHTML = `
    <nav><a href="#section">Navigation link</a></nav>
    <main>
      <a href="#section">Read <em>the section</em></a>
      <h2 id="section">The section</h2>
    </main>`
})

afterEach(() => {
  document.body.removeEventListener('click', hashClickHandler)
  document.documentElement.scrollTop = 0
  document.body.innerHTML = ''
  window.history.replaceState({}, '', '/')
  vi.clearAllTimers()
  vi.useRealTimers()
})

test.each(['link', 'emphasis'] as const)(
  'clicking the %s scrolls to the article section and updates the URL',
  (role) => {
    const heading = screen.getByRole('heading')
    vi.spyOn(heading, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 480, 100, 30))
    const target = role === 'link' ? screen.getByRole('link', { name: 'Read the section' }) : screen.getByRole(role)

    expect(fireEvent.click(target)).toBe(false)
    vi.runAllTimers()

    expect(document.documentElement.scrollTop).toBe(480)
    expect(window.location.hash).toBe('#section')
  },
)

test.each([
  ['https://elsewhere.example/article/#section', 'another site'],
  ['/other-article/#section', 'another page'],
  ['#missing-section', 'a missing section'],
])('leaves a link to %s (%s) to the browser', (href) => {
  const anchor = screen.getByRole<HTMLAnchorElement>('link', { name: 'Read the section' })
  anchor.href = href
  expect(fireEvent.click(anchor)).toBe(true)
})

test('leaves links outside the article to the browser', () => {
  expect(fireEvent.click(screen.getByRole('link', { name: 'Navigation link' }))).toBe(true)
})
