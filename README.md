# GeneVision — AI‑Powered Bioinformatics Platform

A modern bioinformatics web app for DNA, RNA, and protein sequence analysis with AI‑style insights and 3D molecular visualization.

## Features

### 🧬 Sequence Analysis
- **DNA/RNA Analysis**: GC content, nucleotide composition, codon usage patterns
- **Protein Analysis**: Translation, molecular weight, isoelectric point (pI), hydropathy
- **ORF Detection**: Identify ORFs in all reading frames
- **Mutation Analysis**: Compare sequences for variations and mutations

### �‍🔬 Specialist Chatbot (New)
- **Built‑in definitions and how‑tos**: GC content/skew, codon usage/bias, ORF, reading frames, translation, hydropathy, pI, MW, FASTA, start/stop codons, amino acids
- **Sequence‑aware answers**: GC %, base composition, top codons and bias, top ORFs, translation (length/MW/pI/hydropathy), protein summaries
- **Local, no external API required** (can be swapped for a real LLM API)

### 📊 Interactive Visualizations
- **Recharts** for interactive charts and comparisons
- Composition analysis with pie/bar charts, codon frequency plots, frame comparison

### 🔬 3D Molecular Visualization
- **3Dmol.js** (`3dmol`) interactive structure viewer
- Multiple styles (cartoon, stick, sphere, line) and coloring schemes
- Export publication‑quality images

### 🔥 Firebase Integration
- Authentication, Firestore, Storage
- Session persistence for analyses

### 🌐 External Integrations
- NCBI, UniProt, PDB access examples

### 🧭 Organism Detection (New)
- Offline k-mer signature classifier (approximate; bundled demo panel)
- Optional Online Search via BLAST through a backend endpoint
- Results integrated in the Specialist page (Analyze → Organism Detection)

## Technology Stack
- **Frontend**: React 18 + TypeScript + Vite 5
- **State**: Zustand
- **Routing**: React Router
- **Forms**: React Hook Form
- **Upload**: React Dropzone
- **Network**: Axios
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **3D**: 3Dmol.js
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Backend**: Firebase (Auth, Firestore, Storage)

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Firebase project (for auth/db/storage)

### Installation
1. Clone the repository
   ```bash
   git clone <repository-url>
   cd genevision
   ```
2. Install dependencies
   ```bash
   npm install
   ```

### Configure Firebase (Recommended: .env)
The repo currently includes inline config in `src/lib/firebase.ts`. For security and flexibility, switch to environment variables.

1) Update `src/lib/firebase.ts` to read from env:
```ts
// src/lib/firebase.ts (example)
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
export default app
```

2) Create `.env` in project root:
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

Never commit real keys to source control.

### Configure Organism Detection (Optional)
Supports approximate offline classification and accurate online search.

1) Offline (default, no setup)
- Uses k-mer signatures with a small demo panel.
- Files: `src/utils/organismDetection.ts`, demo data in `src/data/sampleSequences.ts`.
- Extend coverage by adding more reference sequences or wiring a precomputed k-mer panel.

2) Online (recommended for accuracy)
- Provide a backend endpoint that proxies to BLAST/BLAST+ or similar and returns hits.
- Add to `.env`:
```env
VITE_ORGANISM_API_ENDPOINT=https://your-backend.example.com/organism
VITE_ORGANISM_DB=nt
```
- Expected backend contract:
  - Request (POST JSON): `{ sequence: string, database?: string }`
  - Response (JSON): `{ hits: [{ species: string, score: number }] }` where `score` ~ identity (0..1).

3) UI behavior
- Paste DNA/RNA and click Analyze → see "Organism Detection (Offline)" with top matches.
- If `VITE_ORGANISM_API_ENDPOINT` is set, a "Run Online Search" button appears.

Note: Offline results are approximate; use online search for reliable identification.

### Run
```bash
npm run dev
```
Open http://localhost:5173

### Useful Scripts
- `npm run dev`: Start Vite dev server
- `npm run build`: Type‑check and build for production
- `npm run preview`: Preview the production build
- `npm run lint`: Lint with ESLint

## Project Structure (excerpt)
```
.
├─ public/
├─ src/
│  ├─ components/
│  │  ├─ analysis/
│  │  │  ├─ SequenceInput.tsx
│  │  │  ├─ AnalysisTools.tsx
│  │  │  ├─ ResultsViewer.tsx
│  │  │  └─ SpecialistChatbot.tsx
│  │  ├─ layout/ ...
│  ├─ contexts/
│  ├─ data/
│  ├─ lib/
│  │  └─ firebase.ts
│  ├─ pages/
│  ├─ utils/
│  ├─ App.tsx
│  └─ main.tsx
├─ index.html
├─ vite.config.ts (alias '@' → '/src')
├─ tailwind.config.js
├─ postcss.config.js
├─ tsconfig.json (paths: '@/*' → 'src/*')
└─ package.json
```

## Pages & Routes
- **Home**: Landing page
- **Dashboard**: Auth‑protected
- **Analysis**: Sequence analysis workspace
- **Results**: Charts and AI‑style insights
- **Login / Register**: Authentication
- **Profile**: User profile
- **Specialist**: Advanced tools + Specialist Chatbot
- **AdminPanel**: Role‑gated admin features

## Specialist Chatbot
- **Where**: `src/components/analysis/SpecialistChatbot.tsx`
- **Ask**: "What is GC content?", "Show top ORFs", "What is the codon bias?", "What is the translation MW and pI?"
- **Note**: Local, rule‑based. Swap to LLM API if desired.

## Sample Sequences
- DNA (Human Beta‑Globin), Protein (Human Insulin), and RNA examples included in this README for quick testing.

## API Integration Examples
### NCBI (sequence by accession)
```ts
const fetchNCBISequence = async (accession: string) => {
  const response = await fetch(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=nucleotide&id=${accession}&rettype=fasta&retmode=text`
  )
  return response.text()
}
```

### UniProt (protein FASTA)
```ts
const fetchUniProtData = async (uniprotId: string) => {
  const response = await fetch(`https://www.uniprot.org/uniprot/${uniprotId}.fasta`)
  return response.text()
}
```

## Deployment
1. Build
   ```bash
   npm run build
   ```
2. Preview
   ```bash
   npm run preview
   ```
3. Host the `dist` folder anywhere (Firebase Hosting, Netlify, Vercel, GitHub Pages)
   - Firebase Hosting example:
     ```bash
     npm i -g firebase-tools
     firebase login
     firebase init hosting
     firebase deploy
     ```

## Troubleshooting
- **Firebase config errors**: Ensure all VITE_FIREBASE_* vars are set and valid.
- **3Dmol bundling**: Project is pre‑configured (`optimizeDeps.include: ['3dmol']`). If you see bundling issues, clear cache and retry.
- **Port in use**: Change Vite dev server port or stop the other process.

## Contributing
1. Fork the repo
2. Create a branch: `git checkout -b feature/awesome`
3. Commit: `git commit -m "feat: add awesome"`
4. Push: `git push origin feature/awesome`
5. Open a PR

## License
Licensed under the MIT License.

## Acknowledgments
- **3Dmol.js** — Molecular visualization
- **Recharts** — React charting
- **Firebase** — Backend‑as‑a‑Service
- **Tailwind CSS** — Utility‑first CSS
- **Framer Motion** — Animations
- **NCBI & UniProt** — Biological databases

---

**GeneVision** — Empowering researchers with modern bioinformatics tools and insights.