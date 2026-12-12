export interface CareerGuide {
  id: string
  title: string
  summary: string
  keyMilestones: string[]
  toolsAndGear: string[]
  actionPlan: { step: string; detail: string }[]
}

export const CAREER_GUIDANCE_ARTICLES: CareerGuide[] = [
  {
    id: 'guide-01',
    title: 'How to Become a First-Call Studio & Session Musician',
    summary: 'Producers and music directors hire session players for consistency, speed, and emotional taste. Learn how to prepare charts, master the Nashville Number System, and build a reputation that keeps your calendar booked.',
    keyMilestones: [
      'Master the Nashville Number System and chord chart notation',
      'Learn to dial in tone within 60 seconds of arriving at the studio',
      'Record pristine audio stems with zero clipping and clean time alignment',
      'Build an audio portfolio reel featuring 30-second genre spotlights'
    ],
    toolsAndGear: [
      'High-quality direct box (Radial JDI or Rupert Neve RNDI)',
      'In-ear monitors with flat frequency response (e.g. Shure SE215 / Sennheiser IE 100)',
      'Tablet with ForScore or MobileSheets for instant chart reading',
      'Versatile stage keyboard with dedicated stereo balanced outputs'
    ],
    actionPlan: [
      {
        step: 'Phase 1: Harmonic Fluency',
        detail: 'Practice transposing standards into all 12 keys using numbers (1-4-5-6m-2m). Never rely solely on the transpose button on acoustic or session rigs.'
      },
      {
        step: 'Phase 2: Build Your 60-Second Demo Reel',
        detail: 'Record a video containing 4 distinct 15-second musical styles: gospel ballad, funk groove, cinematic acoustic, and pop comping.'
      },
      {
        step: 'Phase 3: Network with Local Producers and Church MDs',
        detail: 'Show up at rehearsals early, offer to sub for experienced players for free or low rate, and prove your punctuality and reliability.'
      }
    ]
  },
  {
    id: 'guide-02',
    title: 'The Modern Church & Gospel Music Director Playbook',
    summary: 'Mastering the flow of worship services requires technical mastery, spiritual sensitivity, and spontaneous communication with vocalists, pastors, and audio engineers.',
    keyMilestones: [
      'Learn pastoral talk-music voicings and emotional chord movements',
      'Effortlessly modulate between unrelated keys using secondary dominants and pivot chords',
      'Implement multi-tracks, click tracks, and talkback mics for clean communication',
      'Lead efficient 60-minute rehearsals that respect musicians time'
    ],
    toolsAndGear: [
      'Ambient pad soundbank (Worship Essentials / Sunday Keys / MainStage)',
      'MIDI Foot Expression Pedal for smooth volume swell transitions',
      'Stereo DI boxes and noise isolators for hum-free stage audio'
    ],
    actionPlan: [
      {
        step: 'Step 1: The Ambient Pad Foundation',
        detail: 'Always maintain a gentle drone pad on the root key during transitions so there is never dead air between songs or during prayers.'
      },
      {
        step: 'Step 2: Smooth Modulations',
        detail: 'To modulate up a half step (e.g. Eb to E), use the V7 of the new key (B7) or the 2-5 progression of the new key (F#m7 to B7) during the chorus turnaround.'
      },
      {
        step: 'Step 3: Directing Vocalists with Hand Signals',
        detail: 'Establish standard band cues for chorus repeat, bridge build, soft breakdown, and final cut-off.'
      }
    ]
  },
  {
    id: 'guide-03',
    title: 'Building a Private Teaching Studio',
    summary: 'Teaching is one of the most reliable and fulfilling income sources for skilled instrumentalists. Here is how to structure your student packages, retain students for years, and teach effectively.',
    keyMilestones: [
      'Transition from charging per lesson to monthly tuition packages',
      'Create customized practice logs and progress roadmaps for each student',
      'Host biannual student recitals or digital showcases',
      'Apply to join certified teaching platforms like PIANOW'
    ],
    toolsAndGear: [
      'High-speed internet with external USB audio interface (Focusrite Scarlett)',
      'Overhead camera mount for hands-on keyboard/guitar demonstrations',
      'PIANOW Practice Log & Repertoire Tracker for student accountability'
    ],
    actionPlan: [
      {
        step: 'Step 1: Shift to Monthly Tuition',
        detail: 'Never charge per lesson. Charge a flat monthly fee (e.g. $200 - $350/month for 4 weekly sessions) with strict 24-hour reschedule policies.'
      },
      {
        step: 'Step 2: Focus on Student Songs, Not Dry Drills',
        detail: 'Teach scales and theory through songs the student already loves. When they see immediate musical results, retention jumps past 12 months.'
      },
      {
        step: 'Step 3: Join the PIANOW Teaching Roster',
        detail: 'Apply to teach on PIANOW. Approved teachers get a public profile.'
      }
    ]
  },
  {
    id: 'guide-04',
    title: 'Touring & Live Production: Gear, Etiquette, and Stamina',
    summary: 'Life on the road tests your endurance, stagecraft, and interpersonal harmony. Learn how to protect your hearing, organize backups, and handle grueling travel itineraries like a pro.',
    keyMilestones: [
      'Custom-molded or high-isolation in-ear monitors to prevent hearing fatigue',
      'Duplicated emergency power supplies and backup patch cables',
      'Maintaining physical agility through pre-show wrist, back, and finger warmups',
      'Managing stage volume and working constructively with house FOH engineers'
    ],
    toolsAndGear: [
      'Molded IEMs or dual-driver earphones (at least -25dB ambient isolation)',
      'Waterproof hard shell flight case (Pelican / Gator)',
      'Universal voltage power adaptors and battery backups'
    ],
    actionPlan: [
      {
        step: '1. Redundancy Rule',
        detail: 'Every critical cable, DI, adapter, and guitar string must have a backup in your gig bag. If it breaks at soundcheck, you have 5 minutes to solve it.'
      },
      {
        step: '2. Respect the FOH Engineer',
        detail: 'Give the sound engineer a neat input list, keep stage amp volume modest, and avoid playing during line checks until your channel is called.'
      },
      {
        step: '3. Hydration & Sleep Routine',
        detail: 'Tour exhaustion ruins timing and accuracy. Limit alcohol, drink electrolytes, and do 10 minutes of stretches before sitting at the instrument.'
      }
    ]
  }
]

export const AUDITION_EPK_CHECKLIST = [
  {
    title: '60-Second Audition Video',
    description: 'Keep your video reel under 90 seconds. Open with your most impressive 15 seconds. Frame your hands and facial expression clearly in good lighting.'
  },
  {
    title: 'Clean Unprocessed Audio Stems',
    description: 'Avoid drown-out reverb or clipping. Bandleaders and producers need to hear your acoustic touch, clean finger velocity, and pocket timing.'
  },
  {
    title: 'One-Page Musical Bio / Resume',
    description: 'List your primary instruments, vocal range, notable live gigs/recordings, gear owned, and active contact numbers (WhatsApp/Phone/Email).'
  },
  {
    title: 'High-Resolution Headshot & Stage Photos',
    description: 'Include 1 clear professional headshot and 1-2 photos of you actively performing on stage with your instrument.'
  },
  {
    title: 'Chart Reading Proof',
    description: 'Mention your reading ability (Standard Notation, Chord Charts, Lead Sheets, or Nashville Numbers).'
  }
]
