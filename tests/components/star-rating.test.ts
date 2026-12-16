import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { StarRating } from '@/components/star-rating'

const render = (rating: number, label?: string) => renderToStaticMarkup(createElement(StarRating, { rating, label }))
const fills = (html: string) => [...html.matchAll(/data-fill="(\d+)"/g)].map(match => Number(match[1]))

it('fills five stars to match the rating', () => {
  expect(fills(render(5))).toEqual([100, 100, 100, 100, 100])
  expect(fills(render(3.5))).toEqual([100, 100, 100, 50, 0])
  expect(fills(render(4.3))).toEqual([100, 100, 100, 100, 30])
})

it('is read out as words, not as five separate pictures', () => {
  const html = render(4.5, 'Rated 4.5 out of 5 from 2 reviews')

  expect(html).toContain('role="img"')
  expect(html).toContain('aria-label="Rated 4.5 out of 5 from 2 reviews"')
  expect(render(4)).toContain('aria-label="4 out of 5 stars"')
})
