/**
 * FamilySearch person page scraper.
 *
 * Flow:
 *   1. extractPidFromUrl(anyFsUrl) → PID string (e.g. "KWNN-2MF")
 *   2. scrapeFamilySearchPerson(pid) → { name, birthYear, deathYear, photoUrl }
 *
 * Scrapes the static public page: ancestors.familysearch.org/en/[PID]
 * No headless browser needed — data is in static HTML.
 */

let cheerio;
try {
  cheerio = require('cheerio');
} catch {
  console.warn('[fsScaper] cheerio not available');
}

const https = require('https');

/**
 * Extract the PID from any FamilySearch person URL.
 * Handles formats like:
 *   https://www.familysearch.org/tree/person/details/KWNN-2MF
 *   https://ancestors.familysearch.org/en/KWNN-2MF
 *   https://familysearch.org/ark:/61903/4:1:KWNN-2MF
 */
function extractPidFromUrl(url) {
  if (!url) return null;

  // ark: format
  const arkMatch = url.match(/ark:\/61903\/4:1:([A-Z0-9-]+)/i);
  if (arkMatch) return arkMatch[1].toUpperCase();

  // /tree/person/details/PID or /tree/person/PID
  const treeMatch = url.match(/\/person(?:\/details)?\/([A-Z0-9-]{7,})/i);
  if (treeMatch) return treeMatch[1].toUpperCase();

  // ancestors.familysearch.org/en/PID
  const ancestorsMatch = url.match(/\/en\/([A-Z0-9-]{7,})(?:\/|$)/i);
  if (ancestorsMatch) return ancestorsMatch[1].toUpperCase();

  // Raw PID pattern anywhere in URL
  const pidMatch = url.match(/\b([A-Z0-9]{4}-[A-Z0-9]{3,4})\b/);
  if (pidMatch) return pidMatch[1].toUpperCase();

  return null;
}

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 FamilyStories/1.0' } }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return fetchUrl(res.headers.location).then(resolve).catch(reject);
      }
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    }).on('error', reject);
  });
}

/**
 * Scrape a FamilySearch person page for basic bio info.
 * Returns { name, birthYear, deathYear, photoUrl } or throws.
 */
async function scrapeFamilySearchPerson(pid) {
  if (!cheerio) throw new Error('cheerio is not installed');

  const url = `https://ancestors.familysearch.org/en/${pid}`;
  const { status, body } = await fetchUrl(url);

  if (status !== 200) {
    throw new Error(`FamilySearch returned status ${status} for PID ${pid}`);
  }

  const $ = cheerio.load(body);

  // FamilySearch pages are JavaScript-rendered SPAs.
  // The static HTML only contains a generic shell — no person data.
  // Check if we actually got person data by looking for og:title or title with a person name.
  const pageTitle = $('title').text().trim();
  const ogTitle = $('meta[property="og:title"]').attr('content') || '';
  const ogDescription = $('meta[property="og:description"]').attr('content') || '';

  // If the title is generic (just "FamilySearch.org"), the page is a JS SPA with no static data
  if (!ogTitle && (pageTitle === 'FamilySearch.org' || pageTitle === 'FamilySearch')) {
    throw new Error('JavaScript-rendered page — no static data available. Please enter ancestor details manually.');
  }

  // If we somehow got og:title with a name, use it
  const name = ogTitle || $('h1').first().text().trim() || null;

  // Extract years from og:description
  let birthYear = null;
  let deathYear = null;
  const yearMatch = (ogDescription || '').match(/(\d{4})[–\-–](\d{4})/);
  if (yearMatch) {
    birthYear = yearMatch[1];
    deathYear = yearMatch[2];
  }

  const photoUrl = $('meta[property="og:image"]').attr('content') || null;

  if (!name) throw new Error('Could not parse name from FamilySearch page');

  return { name, birthYear, deathYear, photoUrl };
}

module.exports = { extractPidFromUrl, scrapeFamilySearchPerson };
