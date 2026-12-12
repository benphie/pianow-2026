import type { Metadata } from 'next'
import { AuthLink } from '@/components/auth/auth-link'
import { ChordLadder } from '@/components/landing/chord-ladder'
import { FirstTune } from '@/components/landing/first-tune'
import { LockedPageNotice } from '@/components/landing/locked-page-notice'
import { BLOG_POSTS } from '@/lib/blog-data'

// Shown at "/" to everyone who is not logged in (see middleware.ts)

const title = 'PIANOW: learn piano, from your first note to gospel chords'
const description =
  'Play your first tune right on the page, then sign up for piano and drum lessons, a practice log, articles for working musicians and an instrument shop.'

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, images: ['/pianow logo1.png'] },
}

const focus =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400'
const goldButton = `inline-flex h-12 items-center justify-center rounded-md bg-gold-400 px-7 text-lg font-semibold text-purple-950 transition-colors hover:bg-gold-300 ${focus}`
const outlineButton = `inline-flex h-12 items-center justify-center rounded-md border border-purple-400 px-7 text-lg font-semibold text-white transition-colors hover:border-white ${focus}`

// From the practice plan in the article "The 30-Minute Deliberate Practice System"
const practicePlan = [
  { minutes: 5, size: 'lg:flex-[5]', title: 'Warm up', text: 'Slow scales, loose wrists.', color: 'bg-purple-200 text-purple-950' },
  { minutes: 10, size: 'lg:flex-[10]', title: 'Fix the hard part', text: 'Loop the two bars that trip you up, with a metronome.', color: 'bg-purple-600 text-white' },
  { minutes: 10, size: 'lg:flex-[10]', title: 'Play it through', text: 'Whole sections now. Listen to the phrasing.', color: 'bg-purple-800 text-white' },
  { minutes: 5, size: 'lg:flex-[5]', title: 'Make something up', text: 'Then write it in your log.', color: 'bg-gold-400 text-purple-950' },
]

const instruments = [
  { name: 'Yamaha PSR-E473', keys: '61 keys', image: 'yamaha-psr-e473', width: 640, height: 207 },
  { name: 'Roland FP-30X', keys: '88 weighted keys', image: 'roland-fp-30x', width: 760, height: 601 },
  { name: 'Korg B2', keys: '88 weighted keys', image: 'korg-b2', width: 760, height: 539 },
  { name: 'Roland RP-107', keys: '88 weighted keys', image: 'roland-rp-107', width: 760, height: 587 },
]

const questions = [
  {
    question: 'Does it cost anything to join?',
    answer: 'No. Signing up is free and we don’t ask for card details.',
  },
  {
    question: 'I’ve never played before. Is that all right?',
    answer: 'Yes. There is a first piano lesson, then lessons on naming the notes, counting rhythms and building simple chords.',
  },
  {
    question: 'Do I need a piano?',
    answer:
      'Not to look around. To follow the lessons you’ll want something with keys, and a basic 61-key keyboard is enough to start on.',
  },
  {
    question: 'Is it only piano?',
    answer: 'Piano and keyboard come first. There are drum lessons too, and the shop also has guitars and audio gear.',
  },
  {
    question: 'Why do I have to log in?',
    answer: 'Your practice log, cart and profile are yours, so PIANOW asks who you are before opening them.',
  },
]

export default function LandingPage() {
  return (
    // The landing page keeps its own colours in both light and dark mode
    <div className="bg-white text-purple-950">
      <header className="sticky top-0 z-30 border-b border-purple-100 bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
          <img src="/landing/pianow-logo.png" alt="PIANOW" width={153} height={48} className="h-9 w-auto sm:h-11" />
          <nav aria-label="Account" className="flex items-center gap-2 sm:gap-4">
            <AuthLink to="login" className={`rounded-md px-3 py-2 font-semibold text-purple-800 hover:bg-purple-50 ${focus}`}>
              Log in
            </AuthLink>
            <AuthLink to="signup" className={`rounded-md bg-purple-700 px-4 py-2 font-semibold text-white hover:bg-purple-800 ${focus}`}>
              Sign up
            </AuthLink>
          </nav>
        </div>
      </header>

      <main>
        <LockedPageNotice />

        <section className="bg-purple-950 text-white">
          <div className="container mx-auto grid gap-4 px-4 pb-4 pt-7 sm:gap-6 sm:pt-10 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-8 lg:pt-14">
            <h1 className="text-balance text-[2.6rem] font-semibold leading-[1.02] sm:text-6xl lg:col-span-7 lg:text-7xl">
              Your first tune is fifteen notes long.
            </h1>
            <div className="lg:col-span-5">
              <p className="max-w-md text-lg leading-relaxed text-purple-100">
                Follow the gold key to play the opening of Ode to Joy. Then sign up and learn the next one.
              </p>
              <div className="mt-4 flex flex-wrap gap-3 sm:mt-5">
                <AuthLink to="signup" className={goldButton}>
                  Sign up free
                </AuthLink>
                <AuthLink to="login" className={outlineButton}>
                  Log in
                </AuthLink>
              </div>
            </div>
          </div>
          <FirstTune />
        </section>

        <section className="container mx-auto px-4 py-20 lg:py-28">
          <div className="mb-12 max-w-2xl">
            <h2 className="text-4xl font-semibold sm:text-5xl">Hear how far you can go.</h2>
            <p className="mt-4 text-lg leading-relaxed text-purple-900">
              Pick a stage and listen. It starts with a single note and ends with the chords that give gospel its pull.
            </p>
          </div>
          <ChordLadder />
        </section>

        <section className="bg-purple-50 py-20 lg:py-28">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl">
              <h2 className="text-4xl font-semibold sm:text-5xl">Thirty minutes is enough.</h2>
              <p className="mt-4 text-lg leading-relaxed text-purple-900">
                Half an hour with a plan beats two hours of drifting. This is the plan from our practice guide.
              </p>
            </div>

            <ol className="mt-12 flex flex-col overflow-hidden rounded-md lg:flex-row">
              {practicePlan.map(part => (
                <li key={part.title} className={`p-5 lg:min-h-52 lg:p-6 ${part.minutes === 10 ? 'py-9' : ''} ${part.size} ${part.color}`}>
                  <p className="font-display text-3xl font-semibold">{part.minutes} min</p>
                  <h3 className="mt-3 text-lg font-semibold">{part.title}</h3>
                  <p className="mt-1 leading-snug">{part.text}</p>
                </li>
              ))}
            </ol>

            <div className="mt-16 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <img
                src="/home/piano-practice-room.jpg"
                alt="A digital piano in a dimly lit practice room"
                width={1024}
                height={1024}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-md object-cover lg:col-span-6"
              />
              <div className="lg:col-span-6">
                <h3 className="font-display text-3xl font-semibold">A log that remembers for you</h3>
                <p className="mt-3 max-w-lg text-lg leading-relaxed text-purple-900">
                  Write down what you played, for how long and how fast. A chart adds up the minutes you practised each
                  day.
                </p>
                <figure className="mt-8 max-w-md border-t-4 border-gold-400 bg-white p-6">
                  <figcaption className="text-purple-700">An example entry</figcaption>
                  <p className="mt-2 text-2xl font-semibold">C major scale, hands together</p>
                  <dl className="mt-4 grid grid-cols-3 gap-4">
                    <div>
                      <dt className="text-sm text-purple-700">Time</dt>
                      <dd className="text-lg font-semibold">20 min</dd>
                    </div>
                    <div>
                      <dt className="text-sm text-purple-700">Tempo</dt>
                      <dd className="text-lg font-semibold">80 BPM</dd>
                    </div>
                    <div>
                      <dt className="text-sm text-purple-700">Target</dt>
                      <dd className="text-lg font-semibold">96 BPM</dd>
                    </div>
                  </dl>
                  <p className="mt-4 leading-relaxed">Thumb crossing is smoother. Left hand still rushes on the way down.</p>
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-20 lg:py-28">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-semibold sm:text-5xl">Need something to play?</h2>
            <p className="mt-4 text-lg leading-relaxed text-purple-900">
              Members can browse keyboards and pianos from Yamaha, Roland, Korg, Kawai, Casio and Kurzweil, along with
              guitars, drums and audio gear.
            </p>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4 lg:gap-x-10">
            {instruments.map(instrument => (
              <li key={instrument.name} className="flex flex-col justify-end">
                <img
                  src={`/landing/${instrument.image}.webp`}
                  alt=""
                  width={instrument.width}
                  height={instrument.height}
                  loading="lazy"
                  className="w-full"
                />
                <div className="mt-5 border-t-2 border-gold-400 pt-4">
                  <h3 className="text-lg font-semibold">{instrument.name}</h3>
                  <p className="text-purple-800">{instrument.keys}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-purple-50 py-20 lg:py-28">
          <div className="container mx-auto grid gap-16 px-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-4xl font-semibold sm:text-5xl">Read between sessions.</h2>
              <p className="mt-4 text-lg leading-relaxed text-purple-900">
                Articles on harmony, church music, practice, gear and life as a working musician.
              </p>
              <ul className="mt-8 divide-y divide-purple-200 border-y border-purple-200">
                {BLOG_POSTS.slice(0, 4).map(post => (
                  <li key={post.id} className="py-5">
                    <h3 className="text-xl font-semibold leading-snug">{post.title}</h3>
                    <p className="mt-1 text-purple-700">{post.category}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-md bg-purple-800 p-8 text-white lg:p-10">
                <h2 className="text-3xl font-semibold sm:text-4xl">Do you teach?</h2>
                <p className="mt-4 text-lg leading-relaxed text-purple-100">
                  PIANOW is looking for its first teachers. Make an account, then tell us about yourself and what you teach.
                </p>
                <a href="/auth/signup?redirect=%2Fteachers%2Fapply" className={`mt-7 ${goldButton}`}>
                  Apply to teach
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto grid gap-10 px-4 py-20 lg:grid-cols-12 lg:py-28">
          <h2 className="text-4xl font-semibold sm:text-5xl lg:col-span-4">Before you join</h2>
          <div className="divide-y divide-purple-200 border-y border-purple-200 lg:col-span-8">
            {questions.map(({ question, answer }) => (
              <details key={question} className="group">
                <summary className={`flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-semibold [&::-webkit-details-marker]:hidden ${focus}`}>
                  {question}
                  <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-purple-600 transition-transform group-open:rotate-45" aria-hidden="true">
                    <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
                  </svg>
                </summary>
                <p className="max-w-2xl pb-6 text-lg leading-relaxed text-purple-900">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden bg-purple-950 text-white">
          <img
            src="/home/lesson-jazz.jpg"
            alt=""
            width={960}
            height={540}
            loading="lazy"
            className="absolute inset-y-0 right-0 hidden h-full w-3/5 object-cover [mask-image:linear-gradient(to_right,transparent,black_55%)] lg:block"
          />
          <div className="container relative mx-auto px-4 py-24 lg:py-36">
            <h2 className="max-w-xl text-balance text-5xl font-semibold leading-[1.05] sm:text-6xl">
              Come and learn the next one.
            </h2>
            <div className="mt-9 flex flex-wrap gap-3">
              <AuthLink to="signup" className={goldButton}>
                Sign up free
              </AuthLink>
              <AuthLink to="login" className={outlineButton}>
                Log in
              </AuthLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-purple-950 text-purple-200">
        <div className="container mx-auto flex flex-col gap-4 border-t border-purple-800 px-4 py-8 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} PIANOW</p>
          <p>
            Questions? Call{' '}
            <a href="tel:0769397959" className={`rounded-sm text-white underline underline-offset-4 ${focus}`}>
              0769 397959
            </a>{' '}
            or{' '}
            <a href="tel:0781609660" className={`rounded-sm text-white underline underline-offset-4 ${focus}`}>
              0781 609660
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
