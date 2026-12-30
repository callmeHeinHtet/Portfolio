export const googleSkillsProfile = 'https://www.skills.google/public_profiles/2a39bc0b-a153-4c51-bd35-9862814bbb2a'

export interface Badge {
  name: string
  title: string
  description: string
  earned: string
  image: string
  sticker?: string
  url: string
  detailsOnly?: boolean
}

// Keep the newest awards first. The showcase uses the first five.
export const badges: Badge[] = [
  {
    name: 'AWS',
    title: 'AWS Knowledge: Cloud Essentials - Training Badge',
    description: 'For AWS Cloud Essentials, I compared compute, storage and database services and learned how AWS and customers share security responsibilities.',
    earned: '2026-12-30',
    image: '/images/aws-cloud-essentials.png',
    sticker: '/images/aws-sticker.svg',
    url: 'https://www.credly.com/org/amazon-web-services/badge/aws-knowledge-cloud-essentials-training-badge',
    detailsOnly: true,
  },
  {
    name: 'Hosting',
    title: 'Build a Website on Google Cloud',
    description: 'I deployed a sample storefront on Google Kubernetes Engine with separate services for orders and products.',
    earned: '2026-12-27',
    image: '/images/google-hosting.png',
    sticker: '/images/hosting-sticker.svg',
    url: `${googleSkillsProfile}/badges/30624051`,
  },
  {
    name: 'Cloud SQL',
    title: 'Create and Manage Cloud SQL for PostgreSQL Instances',
    description: 'I practiced migrating a PostgreSQL database to Cloud SQL and restoring it to a specific point in time.',
    earned: '2026-12-27',
    image: '/images/google-cloud-sql.png',
    sticker: '/images/cloud-sql-sticker.svg',
    url: `${googleSkillsProfile}/badges/30623683`,
  },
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
