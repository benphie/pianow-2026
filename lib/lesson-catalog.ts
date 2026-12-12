export interface CatalogLesson {
  id: number
  title: string
  description: string
  duration: string
  level: string
  instrument: string
  videoUrl: string
}

// The video lessons shown on the home page, the lessons page and each lesson's own page
export const lessons: CatalogLesson[] = [
  {
    id: 1,
    title: "10 Steps to Improvise Jazz",
    description: "Master the fundamentals of jazz improvisation with this comprehensive step-by-step guide.",
    duration: "60 minutes",
    level: "Intermediate",
    instrument: "Piano",
    videoUrl: "/video lessons/10 STEPS TO IMPROVISE JAZZ.mp4",
  },
  {
    id: 2,
    title: "Improvising Beautiful Melodies On The Piano",
    description: "Learn to create stunning melodies and express yourself through piano improvisation.",
    duration: "45 minutes",
    level: "Intermediate",
    instrument: "Piano",
    videoUrl: "/video lessons/Improvising Beautiful Melodies On The Piano.mp4",
  },
  {
    id: 3,
    title: "Left Hand Arpeggio Patterns",
    description: "Master essential left-hand arpeggio patterns to enhance your piano playing technique.",
    duration: "35 minutes",
    level: "Beginner",
    instrument: "Piano",
    videoUrl: "/video lessons/Left Hand Arpeggio Patterns (Piano Lesson).mp4",
  },
  {
    id: 4,
    title: "Dramatic Piano Playing with Arpeggios",
    description: "Learn arpeggio patterns that add intensity and mood to your piano performances.",
    duration: "50 minutes",
    level: "Intermediate",
    instrument: "Piano",
    videoUrl: "/video lessons/Make Your Piano Playing Instantly More Dramatic (Arpeggio Patterns for Intensity and Mood).mp4",
  },
  {
    id: 5,
    title: "Piano Arpeggios Tutorial - 6 Patterns",
    description: "From beginner to pro: master 6 essential arpeggio patterns to inspire your playing.",
    duration: "55 minutes",
    level: "All Levels",
    instrument: "Piano",
    videoUrl: "/video lessons/Piano Arpeggios Tutorial, From Beginner to Pro - 6 Patterns To Inspire Your Playing.mp4",
  },
  {
    id: 6,
    title: "Piano Speed Drills for Accuracy",
    description: "Develop speed and accuracy with targeted piano exercises and practice techniques.",
    duration: "40 minutes",
    level: "Intermediate",
    instrument: "Piano",
    videoUrl: "/video lessons/Piano Speed Drills_ How to Play Faster with Accuracy(1).mp4",
  },
  {
    id: 7,
    title: "Rhythmic Jazz Exercises",
    description: "Coordinate your left and right hands with these essential jazz rhythm exercises.",
    duration: "30 minutes",
    level: "Intermediate",
    instrument: "Piano",
    videoUrl: "/video lessons/RHYTHMIC JAZZ EXERCISES - Coordinate Left & Right Hand.mp4",
  },
  {
    id: 8,
    title: "Advanced Jazz Improvisation Exercises",
    description: "Simple yet effective piano exercises for advanced jazz improvisation techniques.",
    duration: "42 minutes",
    level: "Advanced",
    instrument: "Piano",
    videoUrl: "/video lessons/Simple PIANO EXERCISES for Advanced JAZZ IMPROVISATION.mp4",
  },
  {
    id: 9,
    title: "Understanding Arpeggios",
    description: "Learn what arpeggios are and how to use them effectively in your piano playing.",
    duration: "25 minutes",
    level: "Beginner",
    instrument: "Piano",
    videoUrl: "/video lessons/What Is An Arpeggio- - Piano Lesson (Pianote).mp4",
  },
  {
    id: 10,
    title: "Worship Keyboard Background Playing",
    description: "Master the art of playing worship music in the background with proper technique.",
    duration: "38 minutes",
    level: "Intermediate",
    instrument: "Piano",
    videoUrl: "/video lessons/Worship keyboard tutorial_ playing in the background.mp4",
  },
  {
    id: 11,
    title: "12yu Piano Lesson",
    description: "Specialized piano lesson covering advanced techniques and musical concepts.",
    duration: "50 minutes",
    level: "Advanced",
    instrument: "Piano",
    videoUrl: "/video lessons/12yu.mp4",
  },
]
