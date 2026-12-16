// How a teacher's rating is written on the site

export function ratingText({ average, count }: { average: number; count: number }): string {
  return `Rated ${average} out of 5 from ${count} ${count === 1 ? 'review' : 'reviews'}`
}
