import { Star } from "lucide-react"
import { ratingText } from "@/lib/rating-text"

// Five stars filled to match a rating out of 5. Screen readers hear `label` instead of five pictures.
export function StarRating({ rating, label, className = "h-5 w-5" }: { rating: number; label?: string; className?: string }) {
  return (
    <span role="img" aria-label={label ?? `${rating} out of 5 stars`} className="inline-flex items-center gap-0.5 align-middle">
      {[0, 1, 2, 3, 4].map(index => {
        const fill = Math.round(Math.min(Math.max(rating - index, 0), 1) * 100)
        return (
          <span key={index} data-fill={fill} className="relative inline-block">
            <Star aria-hidden="true" className={`${className} text-amber-500`} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
              <Star aria-hidden="true" className={`${className} fill-amber-500 text-amber-500`} />
            </span>
          </span>
        )
      })}
    </span>
  )
}

// A teacher's average as stars, with the number and how many reviews it comes from
export function RatingSummaryLine({
  summary,
  className = "",
  starClassName,
}: {
  summary: { average: number; count: number }
  className?: string
  starClassName?: string
}) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 ${className}`}>
      <StarRating rating={summary.average} label={ratingText(summary)} className={starClassName} />
      <span aria-hidden="true">
        {summary.average} · {summary.count} {summary.count === 1 ? "review" : "reviews"}
      </span>
    </p>
  )
}
