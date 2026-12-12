import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import LandingPage from '@/app/welcome/page'
import { TUNE } from '@/components/landing/tune'

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }))

it('only links to logging in, signing up and phoning, because everything else is locked', () => {
  const html = renderToStaticMarkup(LandingPage())
  const links = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(match => match[1])

  expect(links.length).toBeGreaterThan(0)
  expect(links.filter(href => !/^(\/auth\/(login|signup)|tel:)/.test(href))).toEqual([])
})

it('has a tune that matches the headline and fills four bars', () => {
  expect(TUNE).toHaveLength(15)
  expect(TUNE.reduce((beats, note) => beats + note.beats, 0)).toBe(16)
})
