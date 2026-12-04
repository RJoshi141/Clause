# Clause

Know what your landlord owes you.

Clause helps renters in **San Francisco** and **New York City** understand where they stand. Upload your lease and describe the problem. Clause reads the lease, checks it against current local and state law, looks up your building's public record, and gives you a brief: your rights with citations, lease clauses that don't hold up, next steps, a letter to your landlord, and who can help.

## How it works

1. **Intake.** Address, ZIP, the issue, and the lease (a PDF or photos). The ZIP sets the jurisdiction and neighborhood.
2. **Read the lease.** The AI model reads the documents directly (no separate OCR step) and pulls out a fixed-shape case file: rent, deposit, term, and the clauses that matter.
3. **Building record.** City open data, no key needed:
   - NYC: HPD housing code violations and 311 heat/hot water complaints
   - SF: Department of Building Inspection complaints
4. **Research.** Live web search, steered toward official sources (sf.gov, nyc.gov, state codes, court self-help) and anchored on a checked baseline of each city's rules. It also searches for tenant reviews of the building, labeled as anecdotal.
5. **Brief.** Structured output, so every brief has the same shape: rights (with strength and citation), lease flags, building signals, options, ordered next steps, contacts and a letter.

Progress streams to the UI as each step finishes, including the searches being run.

## Run it

```bash
npm install
cp .env.example .env.local   # add your Anthropic API key
npm run dev
```

Open http://localhost:3000. Without a key, the two sample cases still work (**See a sample case**).

## Demo on GitHub Pages

GitHub Pages only serves static files, so the Pages build is a demo: the full flow works, and it shows a sample answer for the visitor's city. Live checks need the server (run locally, or deploy to a host that runs Next.js, like Vercel, with `ANTHROPIC_API_KEY` set there).

1. In the repo on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main`. The workflow in `.github/workflows/pages.yml` builds and publishes to `https://<user>.github.io/<repo>/`.

To try the Pages build locally: `npm run build:pages`, then serve the `out` folder.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS + Lucide icons
- Anthropic API: document reading, web search tool, structured output via tool use
- NYC Open Data and DataSF (Socrata)

## Privacy

Uploaded files are read in memory to write the brief, then discarded. Nothing is stored or logged.

## Disclaimer

Clause gives legal information, not legal advice.
