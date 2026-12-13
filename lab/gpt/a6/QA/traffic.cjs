// Run with "node QA/traffic.cjs" from the a6 folder. No browser or packages.
// Observe positions directly, without consulting the model's built-in audit,
// leader links, per-step displacement, assigned lane or stop targets.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const {createHash} = require('node:crypto')
const file = path.resolve(__dirname, '../src/traffic.js')
const source = fs.readFileSync(file, 'utf8')
const create = vm.compileFunction(source + '\nreturn buildTraffic', [], {filename: file})()
const hz = 720000 // exact integer clock for all three frame rates and ms delays
const cycle = 56 * hz, cycles = 25, end = cycle * cycles
const stripes = [238.75, 300, 370.9]
const carHalf = 2.2, carSide = 1.07, person = .32, track = 401 - 214
const round = n => +n.toFixed(4)
const visible = x => x + carHalf > 218 && x - carHalf < 397

function expected(now) {
  // First frame is 15.5 seconds into the pedestrian interval.
  const time = (now + 45 * hz) % cycle
  if (time < 24 * hz) return 'go'
  if (time < 28 * hz) return 'amber'
  if (time < 29.5 * hz || time >= 54.5 * hz) return 'allred'
  return 'walk'
}

function test(fps) {
  const sim = create(), cars = Array.from(sim.cars), people = Array.from(sim.walkers)
  const lanes = Array.from({length: 8}, () => [])
  const lastX = cars.map(c => c.x), lastV = cars.map(c => c.speed)
  const lastZ = people.map(p => p.z), trips = people.map(() => 0)
  const signs = people.map(p => Math.sign(p.speed * p.dir))
  const entries = Array(8).fill(0), stops = Array(6).fill(0), arrivals = Array(3).fill(0)
  const errors = {}
  let clock = 0, frames = 0, seed = 938167, wraps = 0
  let following = Infinity, walkGap = Infinity, carPedGap = Infinity
  let barGap = Infinity, plotGap = Infinity, brake = 0, speed = 0, maxDt = 0
  function fail(key, id) {
    if (!errors[key]) errors[key] = {firstSecond: round(clock / hz), id, count: 0}
    errors[key].count++
  }
  function nextStep() {
    if (fps) return hz / fps
    // Seeded 3–51 ms frame times, plus a dropped-frame burst every 79 frames.
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return (frames % 79 === 78 ? 170 : 3 + seed % 49) * (hz / 1000)
  }
  if (cars.length !== 56 || people.length !== 24) fail('actor count', 0)
  for (let i = 0; i < cars.length; i++) {
    const z = cars[i].z
    const lane = z < 89.5 ? Math.floor((z - 75.5) / 3.25) : 4 + Math.floor((z - 90.5) / 3.25)
    if (!lanes[lane]) fail('lane missing', i)
    else lanes[lane].push(i)
  }
  const crossing = people.map(p => stripes.findIndex(x => Math.abs(p.x - x) + person <= 2.25))
  // Same crossing and same lane are the only possible within-mode pairs.
  // Check disjoint path envelopes every frame before using those groups.
  let step = 0
  for (;;) {
    const before = expected(clock)
    if (step) sim.tick(step / hz)
    clock += step
    const dt = step / hz, phase = expected(clock)
    const pedOnly = phase === 'walk', red = pedOnly || phase === 'allred'
    if (phase !== sim.phase) fail('signal schedule', sim.phase)
    maxDt = Math.max(maxDt, dt)
    for (let l = 0; l < lanes.length; l++) {
      const group = lanes[l], dir = l < 4 ? -1 : 1
      const edge = (dir < 0 ? 75.5 : 90.5) + (l % 4) * 3.25
      for (let a = 0; a < group.length; a++) {
        const i = group[a], c = cars[i]
        if (sim.cars[i] !== c || !Number.isFinite(c.x + c.z + c.speed) ||
            c.z - carSide < edge || c.z + carSide > edge + 3.25 || c.dir !== dir ||
            c.x < 214 || c.x > 401) fail('car path', i)
        plotGap = Math.min(plotGap, c.z - carSide - 73)
        let dx = (c.x - lastX[i]) * dir
        // The hidden travel distance between clipped bodies is 8 - 4.4 m.
        // A 170 ms frame may still show the last edge of the outgoing car
        // OR the first edge of the incoming car, but never both. Validate
        // the actual distance travelled across the seam below as well.
        if (dx < -track / 2) {
          wraps++
          if (visible(c.x) && visible(lastX[i])) fail('visible wrap', i)
          dx += track
        }
        if (dx < -1e-7 || dx > 13.5 * dt + 1e-7 || c.speed < 0 || c.speed > 13.5 ||
            c.speed - lastV[i] > 2.7 * dt + 1e-7 ||
            lastV[i] - c.speed > 3.55 * dt + 1e-7) fail('car motion', i)
        speed = Math.max(speed, c.speed)
        if (step) brake = Math.max(brake, (lastV[i] - c.speed) / dt)
        for (let b = 0; b < a; b++) {
          const distance = Math.abs(c.x - cars[group[b]].x)
          const gap = Math.min(distance, track - distance) - 2 * carHalf
          following = Math.min(following, gap)
          if (gap < 0) fail('vehicle overlap', i)
        }
        for (let k = 0; k < stripes.length; k++) {
          // Front bumper to the near edge of the 0.4 m bar.
          const gap = (stripes[k] - c.x) * dir - 4.7 - carHalf
          if (gap < 0 && gap + dx >= 0) {
            entries[l]++
            if (red || before === 'walk' || before === 'allred') fail('red entry', i)
          }
          if (pedOnly && gap < 0 && (c.x - stripes[k]) * dir < carHalf + 2.25)
            fail('blocked pedestrian crossing', i)
          if (before === 'walk' && phase === 'allred' && gap >= 0 && gap < 1.5 && !c.speed) {
            barGap = Math.min(barGap, gap)
            stops[2*k + (dir > 0 ? 1 : 0)]++
          }
        }
        lastX[i] = c.x
        lastV[i] = c.speed
      }
    }
    for (let i = 0; i < people.length; i++) {
      const p = people[i], k = crossing[i], dz = p.z - lastZ[i]
      const inside = Math.abs(p.z - 89.5) <= 14 + person
      const wasInside = Math.abs(lastZ[i] - 89.5) <= 14 + person
      const ramp = p.z > 103.5 ? p.z - 103.5 : 75.5 - p.z
      const ground = .15 * Math.min(1, Math.max(0, ramp / 1.35)) + (p.z < 75.5 ? .14 * Math.max(0, (ramp - 1.35) / 1.15) : 0)
      if (sim.walkers[i] !== p || k < 0 || !Number.isFinite(p.x + p.y + p.z + p.speed) ||
          Math.abs(p.x - stripes[k]) + person > 2.25 || p.z + person > 111 ||
          Math.abs(p.y - ground) > 1e-6) fail('pedestrian path', i)
      plotGap = Math.min(plotGap, p.z - person - 73)
      if (Math.abs(dz) > dt * 2 + 1e-7 || p.speed < 0 || p.speed > 2)
        fail('pedestrian motion', i)
      if ((inside || p.speed > 0) && !pedOnly) fail('pedestrian signal', i)
      if (!wasInside && inside) signs[i] = Math.sign(dz)
      if (inside && dz * signs[i] < -1e-7) fail('turn on roadway', i)
      if (wasInside && !inside) { trips[i]++; arrivals[k]++ }
      for (let j = 0; j < i; j++) if (crossing[j] === k) {
        const q = people[j], x = Math.abs(q.x - p.x), z = q.z - p.z
        const gap = Math.sqrt(x*x + z*z) - 2 * person
        walkGap = Math.min(walkGap, gap)
        if (gap < 0) fail('pedestrian overlap', i)
      }
      for (let j = 0; j < cars.length; j++) {
        const c = cars[j]
        const x = Math.max(0, Math.abs(c.x - p.x) - carHalf)
        if (x > carPedGap + person) continue
        const z = Math.max(0, Math.abs(c.z - p.z) - carSide)
        const gap = Math.sqrt(x*x + z*z) - person
        carPedGap = Math.min(carPedGap, gap)
        if (gap < 0) fail('pedestrian and car overlap', j)
      }
      lastZ[i] = p.z
    }
    if (clock >= end) break
    step = Math.min(nextStep(), end - clock)
    frames++
  }
  if (plotGap <= 0) fail('plot intrusion', 0)
  if (entries.includes(0) || stops.includes(0) || trips.some(n => n !== cycles)) fail('incomplete traversal', 0)
  return {fps: fps || 'stutter', frames, maxFrameMs: round(maxDt * 1000), wraps, passesByLane: entries,
    stopsByApproach: stops, pedestrianTripsByCrossing: arrivals,
    minClearanceM: {bumperToBumper: round(following), bumperToBar: round(barGap),
      betweenWalkers: round(walkGap), carToWalker: round(carPedGap), toPlot: round(plotGap)},
    maxSpeedMps: round(speed), maxDecelMps2: round(brake), errors}
}

const runs = [30, 60, 144, 0].map(test)
const ok = runs.every(run => !Object.keys(run.errors).length)
const result = {ok, source: 'src/traffic.js', sha256: createHash('sha256').update(source).digest('hex'),
  cyclesPerRun: cycles, secondsPerRun: end / hz, crossingXM: stripes, approachOrder: ['-X', '+X'],
  carEnvelopeM: [2 * carHalf, 2 * carSide], walkerRadiusM: person, plotLimitZM: 73, runs}
const json = JSON.stringify(result, null, 2) + '\n'
fs.writeFileSync(path.join(__dirname, 'traffic.json'), json)
process.stdout.write(json)
if (!ok) process.exitCode = 1
