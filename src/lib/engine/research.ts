/**
 * ENGINE LAYER — multi-source evidence network.
 * The assistant consults the major research databases simultaneously:
 *  • PEDro        — physiotherapy trials, reviews & guidelines
 *  • PubMed       — the biomedical literature (latest-first available)
 *  • Europe PMC   — free original abstracts & full-text links
 *  • ClinicalTrials.gov — ongoing & newly registered trials
 */

export interface PubmedArticle { title: string; pmid: string; journal: string; year: string; url: string }
export interface PmcArticle { title: string; url: string; abstract: string; year: string; openAccess: boolean }
export interface Trial { nct: string; title: string; status: string; phase: string; start: string; url: string }

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36";

async function fetchJson(url: string, timeoutMs = 12000): Promise<Record<string, never> | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as never;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function fetchText(url: string, timeoutMs = 12000): Promise<string> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch {
    return "";
  } finally {
    clearTimeout(t);
  }
}

/* ---------------- PubMed (NCBI E-utilities, keyless) ---------------- */

export async function pubmedSearch(query: string, steps?: string[], latest = false): Promise<PubmedArticle[]> {
  steps?.push(`🧬 Searching PubMed${latest ? " (sorted by newest)" : ""}: “${query}”`);
  const base = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
  const es = await fetchJson(`${base}/esearch.fcgi?db=pubmed&retmode=json&retmax=10&sort=${latest ? "date" : "relevance"}&term=${encodeURIComponent(query)}`);
  const ids: string[] = (es as { esearchresult?: { idlist?: string[] } } | null)?.esearchresult?.idlist ?? [];
  if (ids.length === 0) return [];
  const sm = await fetchJson(`${base}/esummary.fcgi?db=pubmed&retmode=json&id=${ids.slice(0, 8).join(",")}`);
  const result = (sm as { result?: Record<string, { title?: string; fulljournalname?: string; pubdate?: string }> } | null)?.result ?? {};
  const out: PubmedArticle[] = [];
  for (const id of ids.slice(0, 8)) {
    const d = result[id];
    if (!d?.title) continue;
    out.push({
      title: d.title.replace(/<[^>]+>/g, ""),
      pmid: id,
      journal: d.fulljournalname ?? "",
      year: (d.pubdate ?? "").slice(0, 4),
      url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
    });
  }
  steps?.push(`🧬 PubMed returned ${out.length} article(s).`);
  return out;
}

/** The ORIGINAL text: full abstract straight from PubMed. */
export async function pubmedAbstract(pmid: string, steps?: string[]): Promise<string> {
  steps?.push(`📄 Fetching the original abstract of PMID ${pmid}…`);
  const txt = await fetchText(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&rettype=abstract&retmode=text&id=${pmid}`);
  return txt.slice(0, 4200);
}

/* ---------------- Europe PMC (free abstracts & full text) ---------------- */

export async function europePmcSearch(query: string, steps?: string[]): Promise<PmcArticle[]> {
  steps?.push(`📄 Searching Europe PMC for open full texts: “${query}”`);
  const d = await fetchJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query)}&format=json&pageSize=8`);
  const items = (d as { resultList?: { result?: Array<Record<string, unknown>> } } | null)?.resultList?.result ?? [];
  const out: PmcArticle[] = [];
  for (const it of items) {
    const title = (it.title as string) ?? "";
    const pmid = (it.pmid as string) ?? "";
    const pmcid = (it.pmcid as string) ?? "";
    const urls = it.fullTextUrlList as { fullTextUrl?: Array<{ url?: string }> } | undefined;
    const url = urls?.fullTextUrl?.find((u) => u.url)?.url ?? (pmid ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` : pmcid ? `https://europepmc.org/article/MED/${pmcid}` : "");
    if (!title) continue;
    out.push({
      title,
      url,
      abstract: ((it.abstractText as string) ?? "").replace(/<[^>]+>/g, "").slice(0, 900),
      year: (it.pubYear as string) ?? "",
      openAccess: it.isOpenAccess === "Y",
    });
  }
  steps?.push(`📄 Europe PMC returned ${out.length} record(s), ${out.filter((o) => o.openAccess).length} open access.`);
  return out;
}

/* ---------------- ClinicalTrials.gov (new & ongoing trials) ---------------- */

export async function clinicalTrialsSearch(query: string, steps?: string[]): Promise<Trial[]> {
  steps?.push(`🧪 Searching ClinicalTrials.gov (new & ongoing trials): “${query}”`);
  const d = await fetchJson(`https://clinicaltrials.gov/api/v2/studies?query.term=${encodeURIComponent(query)}&pageSize=8&format=json`);
  const studies = (d as { studies?: Array<{ protocolSection?: Record<string, never> }> } | null)?.studies ?? [];
  const out: Trial[] = [];
  for (const s of studies) {
    const p = s.protocolSection as {
      identificationModule?: { NCTId?: string; BriefTitle?: string };
      statusModule?: { OverallStatus?: string };
      designModule?: { Phases?: string[] };
      startDateStruct?: { date?: string };
    } | undefined;
    const nct = p?.identificationModule?.NCTId;
    if (!nct) continue;
    out.push({
      nct,
      title: (p?.identificationModule?.BriefTitle ?? "").slice(0, 200),
      status: p?.statusModule?.OverallStatus ?? "",
      phase: p?.designModule?.Phases?.[0] ?? "N/A",
      start: p?.startDateStruct?.date ?? "",
      url: `https://clinicaltrials.gov/study/${nct}`,
    });
  }
  steps?.push(`🧪 ClinicalTrials.gov returned ${out.length} trial(s).`);
  return out;
}

/* ---------------- unified sweep ---------------- */

export interface EvidenceSweep {
  pubmed: PubmedArticle[];
  pmc: PmcArticle[];
  trials: Trial[];
}

export async function evidenceSweep(query: string, steps?: string[]): Promise<EvidenceSweep> {
  const [pubmed, pmc, trials] = await Promise.all([
    pubmedSearch(query, steps, true),
    europePmcSearch(query, steps),
    clinicalTrialsSearch(query, steps),
  ]);
  return { pubmed, pmc, trials };
}
