import { projects } from '@/data/projects'
import { pageMetadata } from '@/lib/site'
import Restaurant from './Restaurant'

export const metadata = pageMetadata(
  '/restroflow',
  'RestroFlow by Hein Htet Soe | Restaurant POS Demo',
  'Follow a sample restaurant order from the dining room to the kitchen and the guest’s hotel bill.',
)

export default function Page() {
  const project = projects.find(item => item.demo === '/restroflow')!
  return <Restaurant login={project.link} screens={project.gallery!} />
}
