// Lightweight organism detection utilities
// Provides offline approximate species classification using k-mer signatures.
// Designed to be extendable and safe to call in-browser.

export type OrganismHit = {
  species: string
  score: number // 0..1 similarity
  k: number
}

export type OrganismDetectOptions = {
  k?: number // k-mer length; default 5
  topN?: number // number of results to return; default 5
  panel?: Record<string, Record<string, number>> // optional override panel for given k
}

// Minimal built-in panel (example organisms). Extend as needed.
// Each entry contains normalized k-mer frequencies for a given k.
// NOTE: These are illustrative placeholders; replace with panel generated from reference genomes.
import { sampleSequences } from '../data/sampleSequences'

function buildPanelFromSamples(k: number): Record<string, Record<string, number>> {
  const panel: Record<string, Record<string, number>> = {}
  // Map sample IDs to species labels
  const entries: Array<{ species: string; seq?: string }> = [
    { species: 'Homo sapiens', seq: sampleSequences.dna.humanBetaGlobin?.sequence },
    { species: 'Escherichia coli', seq: sampleSequences.dna.ecoli16S?.sequence },
  ]
  for (const e of entries) {
    if (e.seq) {
      const counts = kmerCounts(e.seq, k)
      panel[e.species] = normalizeCounts(counts)
    }
  }
  return panel
}

const OFFLINE_PANELS: Record<number, Record<string, Record<string, number>>> = {
  5: buildPanelFromSamples(5),
}

// Build k-mer counts for an uppercase DNA/RNA string (T/U treated as DNA T)
export function kmerCounts(seq: string, k: number): Record<string, number> {
  const s = seq.replace(/[^ACGTU]/g, '').toUpperCase().replace(/U/g, 'T')
  const counts: Record<string, number> = {}
  if (k <= 0 || s.length < k) return counts
  for (let i = 0; i <= s.length - k; i++) {
    const kmer = s.slice(i, i + k)
    if (/^[ACGT]+$/.test(kmer)) {
      counts[kmer] = (counts[kmer] || 0) + 1
    }
  }
  return counts
}

export function normalizeCounts(counts: Record<string, number>): Record<string, number> {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(counts)) out[k] = v / total
  return out
}

// Cosine similarity between sparse vectors
export function cosineSimilarity(a: Record<string, number>, b: Record<string, number>): number {
  let dot = 0
  let normA = 0
  let normB = 0
  for (const [k, v] of Object.entries(a)) {
    normA += v * v
    if (b[k]) dot += v * b[k]
  }
  for (const v of Object.values(b)) normB += v * v
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

// Detect organism approximately using built-in k-mer panel
export function detectOrganismOffline(sequence: string, opts: OrganismDetectOptions = {}): OrganismHit[] {
  const k = opts.k ?? 5
  const topN = opts.topN ?? 5
  const panel = opts.panel ?? OFFLINE_PANELS[k]
  if (!panel) return []

  const counts = kmerCounts(sequence, k)
  const norm = normalizeCounts(counts)

  const hits: OrganismHit[] = []
  for (const [species, ref] of Object.entries(panel)) {
    const score = cosineSimilarity(norm, ref)
    hits.push({ species, score, k })
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, topN)
}

// ONLINE: BLAST-like search (stub). Wire this to a backend that talks to NCBI BLAST/BLAST+.
export type OnlineDetectRequest = {
  sequence: string
  database?: string // e.g., nt, refseq_representative_genomes
}

export async function detectOrganismOnline(endpoint: string, req: OnlineDetectRequest): Promise<OrganismHit[]> {
  // The endpoint should accept {sequence, database} and return [{species, score}] where score ~ alignment identity.
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
  if (!res.ok) throw new Error(`Online organism detection failed: ${res.status}`)
  const data = await res.json()
  return (data?.hits || []) as OrganismHit[]
}