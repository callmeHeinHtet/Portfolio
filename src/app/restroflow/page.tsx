import { projects } from '@/data/projects'
import Restaurant from './Restaurant'

export const metadata = {
  title: 'RestroFlow · Restaurant and karaoke POS',
  description: 'Follow a sample restaurant order from the dining room to the kitchen and the guest’s hotel bill.',
}

export default function Page() {
  const project = projects.find(item => item.demo === '/restroflow')!
  return <Restaurant login={project.link} screens={project.gallery!} />
}
