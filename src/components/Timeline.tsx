const journey = [
  ['2026', 'Full-stack & AI', 'Building apps with TypeScript, Next.js and Python at Rangsit University.'],
  ['2024', 'Mobile apps', 'Learned to sync data across devices with Flutter and Firebase.'],
  ['2023', 'Web development', 'Built currency trackers and task managers with React and live APIs.'],
  ['2022', 'First lines of code', 'Taught myself HTML, CSS, JavaScript and Git.'],
]

export default function Timeline() {
  return (
    <div id="journey">
      <h3 data-toy="title" data-platform="">My journey</h3>
      <dl>{journey.map(([year, title, detail]) => (
        <div data-toy="row" key={year}>
          <dt><time>{year}</time> {title}</dt>
          <dd>{detail}</dd>
        </div>
      ))}</dl>
    </div>
  )
}
