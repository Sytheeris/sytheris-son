/**
 * IP reputation with escalating bans. Per-instance like the limiter, but the windows are long
 * enough that a cold start rarely resets them mid-attack. Every 4xx the proxy emits is a strike,
 * so a scanner burns itself out in a handful of requests.
 */

type Rec = { strikes: number; until: number }
const g = globalThis as unknown as { __syBan?: Map<string, Rec> }
const bans = (g.__syBan ??= new Map())

/** [strike threshold, ban length in ms] \u2014 checked highest first. */
const STEPS: [number, number][] = [
  [20, 6 * 60 * 60 * 1000],
  [10, 30 * 60 * 1000],
  [5, 5 * 60 * 1000],
  [3, 60 * 1000],
]

export function bannedFor(ip: string) {
  const rec = bans.get(ip)
  if (!rec || !rec.until) return 0
  const left = rec.until - Date.now()
  if (left <= 0) {
    rec.until = 0
    return 0
  }
  return Math.ceil(left / 1000)
}

export function strike(ip: string, weight = 1) {
  if (bans.size > 20000) bans.clear()
  const rec = bans.get(ip) ?? { strikes: 0, until: 0 }
  rec.strikes += weight
  for (const [need, ms] of STEPS) {
    if (rec.strikes >= need) {
      rec.until = Math.max(rec.until, Date.now() + ms)
      break
    }
  }
  bans.set(ip, rec)
  return bannedFor(ip)
}

/** Successful traffic slowly pays strikes back so a legit browser that tripped once isn't punished forever. */
export function forgive(ip: string) {
  const rec = bans.get(ip)
  if (rec && rec.strikes > 0) rec.strikes -= 1
}

export function reputation(ip: string) {
  const rec = bans.get(ip)
  return { strikes: rec?.strikes ?? 0, ban: bannedFor(ip) }
}