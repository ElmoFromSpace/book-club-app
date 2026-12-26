import { makePainter, type Painter, type SceneArt } from './px'
import { readingRoom } from './readingRoom'
import { braveNewWorld, revoltOfThePublic } from './dystopias'
import { brothersKaramazov, crimeAndPunishment } from './russia'
import { flyingCar, sovereignIndividual, toLive } from './journeys'
import { chipWar, dreamMachine, innovatorsDilemma } from './machines'
import { dune } from './dune'
import { misbehaving } from './misbehaving'
import { mediumRaw, trust } from './nights'
import { creativeAct, poorCharlie, steppenwolf } from './quiet'

// Which drawing belongs to which book. The ids match catalogue.ts.
export const SCENES: Record<string, SceneArt> = {
  'brave-new-world': braveNewWorld,
  'revolt-of-the-public': revoltOfThePublic,
  'crime-and-punishment': crimeAndPunishment,
  'brothers-karamazov': brothersKaramazov,
  'to-live': toLive,
  'flying-car': flyingCar,
  'sovereign-individual': sovereignIndividual,
  'chip-war': chipWar,
  'dream-machine': dreamMachine,
  'innovators-dilemma': innovatorsDilemma,
  steppenwolf,
  'creative-act': creativeAct,
  'poor-charlies-almanack': poorCharlie,
  'medium-raw': mediumRaw,
  trust,
  dune,
  misbehaving,
}

const ready = new Map<string, Painter>()   // drawn once, then kept

export function getScene(id: string | null): Painter {
  const name = id && SCENES[id] ? id : 'default'
  let painter = ready.get(name)
  if (!painter) {
    painter = makePainter(SCENES[name] ?? readingRoom)
    ready.set(name, painter)
  }
  return painter
}
