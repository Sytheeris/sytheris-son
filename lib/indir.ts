import 'server-only'
import { promises as fs } from 'fs'
import path from 'path'
import { Zip, ZipDeflate, ZipPassThrough } from 'fflate'
import { kvGet, kvSet } from './store'

/**
 * Packs the whole project into a ZIP for the hidden /indir page. The archive is streamed, so it never hits
 * Vercel's 4.5 MB limit for buffered responses. Secrets, build output and dependencies are always left out.
 */

const ROOT = process.cwd()
const SKIP_DIRS = new Set(['node_modules', '.next', '.git', '.vercel', '.v0-trash', '.design-cache', '.snowflake', '.turbo', '.cache', 'coverage', '.pnpm-store'])
const SKIP_FILES = [/^\.env/i, /\.log$/i, /^tsconfig\.tsbuildinfo$/i, /^__v0_/, /^\.DS_Store$/i, /^Thumbs\.db$/i, /sytheris-store\.json$/i, /\.(pem|key|p12|pfx)$/i]
const ALREADY_COMPRESSED = /\.(png|jpe?g|webp|avif|gif|mp3|mp4|webm|woff2?|zip|gz|glb|ico)$/i
const MAX_FILE = 40 * 1024 * 1024

export type ProjectFile = { rel: string; size: number; mtime: number }
export type IndirState = { removed: boolean; removedAt?: number }

const STATE_KEY = 'indir:state'

export async function getIndirState(): Promise<IndirState> {
  return (await kvGet<IndirState>(STATE_KEY).catch(() => null)) ?? { removed: false }
}

export async function setIndirRemoved(removed: boolean) {
  await kvSet<IndirState>(STATE_KEY, removed ? { removed: true, removedAt: Date.now() } : { removed: false })
}

export async function listProjectFiles(): Promise<ProjectFile[]> {
  const out: ProjectFile[] = []
  async function walk(dir: string) {
    let entries: import('fs').Dirent[]
    try {
      entries = await fs.readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const abs = path.join(dir, entry.name)
      if (entry.isSymbolicLink()) continue
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) await walk(abs)
        continue
      }
      if (!entry.isFile() || SKIP_FILES.some((re) => re.test(entry.name))) continue
      const stat = await fs.stat(abs).catch(() => null)
      if (!stat || stat.size > MAX_FILE) continue
      out.push({ rel: path.relative(ROOT, abs).split(path.sep).join('/'), size: stat.size, mtime: stat.mtimeMs })
    }
  }
  await walk(ROOT)
  return out.sort((a, b) => a.rel.localeCompare(b.rel))
}

export function zipStream(files: ProjectFile[], folder = 'sytheris'): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const zip = new Zip((err, chunk, final) => {
        if (err) {
          controller.error(err)
          return
        }
        controller.enqueue(chunk)
        if (final) controller.close()
      })
      try {
        for (const file of files) {
          const data = await fs.readFile(path.join(ROOT, file.rel)).catch(() => null)
          if (!data) continue
          const name = `${folder}/${file.rel}`
          const entry = ALREADY_COMPRESSED.test(file.rel) ? new ZipPassThrough(name) : new ZipDeflate(name, { level: 6 })
          entry.mtime = new Date(file.mtime)
          zip.add(entry)
          entry.push(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), true)
        }
        zip.end()
      } catch (e) {
        zip.terminate()
        controller.error(e)
      }
    },
  })
}
