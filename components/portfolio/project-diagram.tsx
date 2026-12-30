import { BookingDiagram } from './diagrams/booking'
import { ChangeMapDiagram } from './diagrams/change-map'
import { ConflictDiagram } from './diagrams/conflict'
import { LapGroupsDiagram } from './diagrams/lap-groups'
import { PricePathsDiagram } from './diagrams/price-paths'

const diagrams: Record<string, React.ComponentType> = {
  meditrace: ConflictDiagram,
  'apex-dental-scheduler': BookingDiagram,
  'land-cover-change-detector': ChangeMapDiagram,
  'quantsim-pro': PricePathsDiagram,
  'f1-predictor': LapGroupsDiagram,
}

/** Shows a project's main idea at work. Projects without a diagram render nothing. */
export function ProjectDiagram({ id }: { id: string }) {
  const Diagram = diagrams[id]
  return Diagram ? <Diagram /> : null
}
