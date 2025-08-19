// Central config for app-wide constants
export const ADMIN_EMAIL = 'laxmikanttalli303@gmail.com'

// Optional: backend endpoint for online organism detection (proxy to BLAST/BLAST+)
// Configure via Vite env: VITE_ORGANISM_API_ENDPOINT
export const ORGANISM_API_ENDPOINT = import.meta.env.VITE_ORGANISM_API_ENDPOINT || ''
export const ORGANISM_DEFAULT_DB = import.meta.env.VITE_ORGANISM_DB || 'nt'