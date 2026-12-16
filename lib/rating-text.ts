// How a teacher's rating is written on the site

export function ratingText({ average, count }: { average: number; count: number }): string {
  return `Rated ${average} out of 5 from ${count} ${count === 1 ? 'review' : 'reviews'}`
}

// The average of some ratings, to one decimal place, and how many there are
export function summarizeRatings(ratings: number[]): { average: number; count: number } | null {
  if (ratings.length === 0) return null
  const sum = ratings.reduce((total, rating) => total + rating, 0)
  return { average: Math.round((sum / ratings.length) * 10) / 10, count: ratings.length }
}
