export const googleSkillsProfile = 'https://www.skills.google/public_profiles/2a39bc0b-a153-4c51-bd35-9862814bbb2a'

export interface Badge {
  name: string
  title: string
  description: string
  earned: string
  image: string
  sticker?: string
  url: string
}

// Keep the newest awards first. The showcase uses the first five.
export const badges: Badge[] = [
  {
    name: 'Cloud Run',
    title: 'Develop Serverless Applications on Cloud Run',
    description: 'I deployed a public frontend on Cloud Run and gave its service account access to a private billing API.',
    earned: '2026-12-26',
    image: '/images/google-cloud-run.png',
    sticker: '/images/cloud-run-sticker.svg',
    url: `${googleSkillsProfile}/badges/30611029`,
  },
  {
    name: 'Firebase',
    title: 'Develop Serverless Apps with Firebase',
    description: 'I imported 6,234 records into Firestore and connected a Cloud Run frontend to the REST API.',
    earned: '2026-12-26',
    image: '/images/google-firebase.png',
    sticker: '/images/firebase-sticker.svg',
    url: `${googleSkillsProfile}/badges/30610701`,
  },
]
