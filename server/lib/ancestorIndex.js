const path = require('path');
const { parseAllMemories } = require('./pdfParser');
const { extractAncestorsFromText } = require('./anthropicClient');

const index = new Map(); // id -> AncestorRecord
let indexStatus = { indexed: false, ancestorCount: 0, pdfCount: 0, error: null };

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function makeId(name, birthYear) {
  return `${slugify(name)}-${birthYear && birthYear !== 'unknown' ? birthYear : Date.now()}`;
}

async function buildIndex(memoriesDir) {
  console.log('[index] Starting PDF scan:', memoriesDir);
  indexStatus = { indexed: false, ancestorCount: 0, pdfCount: 0, error: null };

  try {
    const documents = await parseAllMemories(memoriesDir);
    indexStatus.pdfCount = documents.length;
    console.log(`[index] Parsed ${documents.length} document(s)`);

    if (documents.length === 0) {
      console.log('[index] No documents found — seeding demo data');
      seedDemoData();
      indexStatus.indexed = true;
      return;
    }

    for (const doc of documents) {
      console.log(`[index] Extracting ancestors from: ${doc.filename}`);
      try {
        const ancestors = await extractAncestorsFromText(doc.text, doc.filename);
        for (const a of ancestors) {
          const id = makeId(a.name, a.birthYear);
          index.set(id, {
            id,
            name: a.name,
            birthYear: a.birthYear || 'unknown',
            deathYear: a.deathYear || 'unknown',
            summary: a.summary || '',
            rawText: a.excerpt || doc.text.slice(0, 3000),
            pdfSource: doc.filename
          });
        }
        console.log(`[index] Added ${ancestors.length} ancestor(s) from ${doc.filename}`);
      } catch (err) {
        console.error(`[index] Failed to extract from ${doc.filename}:`, err.message);
      }
    }

    indexStatus.ancestorCount = index.size;
    indexStatus.indexed = true;
    console.log(`[index] Done. ${index.size} ancestors indexed.`);
  } catch (err) {
    console.error('[index] Fatal error during indexing:', err);
    indexStatus.error = err.message;
    indexStatus.indexed = true; // allow app to continue with empty index
  }
}

function seedDemoData() {
  const demos = [
    {
      id: 'eliza-jane-crowther-1872',
      name: 'Eliza Jane Crowther',
      birthYear: '1872',
      deathYear: '1951',
      summary: 'A steadfast pioneer woman who crossed the plains as a child and built a homestead in Utah with her bare hands.',
      rawText: `Eliza Jane Crowther was born in 1872 in Nauvoo, Illinois, the third of seven children. When she was just six years old, her family joined a wagon company heading west. The journey took four months. Eliza remembered the smell of sage and the ache in her feet from walking alongside the wagon to spare the oxen. Her mother made her count steps — a game to keep her mind off the distance.

When they arrived in the Salt Lake Valley, her father filed a homestead claim on forty acres of rocky ground south of the city. The first winter, they lived in a dugout — a room carved into the earth, roofed with cottonwood poles and dirt. Eliza said it was the coziest place she ever lived.

By the time she was fifteen, Eliza was teaching the younger children their letters using a piece of charcoal and a flat stone. She had a gift for patience and a fierce belief that every child deserved to know how to read. When the county built a one-room schoolhouse in 1889, Eliza was its first teacher. She taught there for eleven years.

She married Thomas Hancock in 1894 and had eight children, five of whom survived to adulthood. She was known for her bread — the lightest, tallest loaves anyone had ever seen — and for never turning away a hungry neighbor. During the winter of 1917, when a late blizzard cut off the surrounding farms, Eliza organized the women of the community to pool their flour and feed thirty-two families for two weeks.

She died in 1951 at age seventy-nine, surrounded by grandchildren, still sharp enough to correct anyone who misquoted scripture.`,
      pdfSource: 'demo'
    },
    {
      id: 'heber-james-hancock-1868',
      name: 'Heber James Hancock',
      birthYear: '1868',
      deathYear: '1932',
      summary: 'A quiet blacksmith with a gift for carving wood, who made toys for every child in the county during the Great Depression.',
      rawText: `Heber James Hancock was born in 1868 in Provo, Utah, the son of a Welsh immigrant who had come west with the early church members. He learned blacksmithing from his father and was apprenticed at age fourteen to the only smithy in three counties.

Heber was not a man of many words. His wife, Eliza, used to say he could go three days without speaking and not notice. But he noticed everything. He kept a journal — not of feelings or events, but of observations: the color of a sunset over the Wasatch, the way ice formed on the mill pond, the particular sound a hammer made on cold iron versus warm.

In his later years, when his hands grew too stiff for heavy smithing, Heber turned to wood carving. He made animals — horses, dogs, rabbits — small enough to fit in a child's palm. Smooth and exact, each one different. During the worst years of the 1930s, he gave them away freely. Farmers who came to have tools repaired left with a carved horse for their son or a rabbit for their daughter. He never charged for the carvings.

His grandson found a box of unfinished figures in the workshop after Heber died in 1932. There were forty-seven of them, mid-carve — as if he'd had more to give and simply run out of time.`,
      pdfSource: 'demo'
    },
    {
      id: 'mary-katarina-svensson-1891',
      name: 'Mary Katarina Svensson',
      birthYear: '1891',
      deathYear: '1978',
      summary: 'A Swedish immigrant who arrived in America speaking no English and became the first woman elected to the local school board.',
      rawText: `Mary Katarina Svensson arrived in New York harbor in April of 1909, eighteen years old, carrying a single trunk and speaking no English. She had memorized three sentences: "I am looking for work," "I am honest and strong," and "Please, where is the train?"

She had a cousin in Minnesota who had found work in a canning factory. Mary found her way there by holding out a piece of paper with the address written on it to anyone who looked official. It took her four days.

The canning factory was cold and loud and the foreman spoke too fast. But Mary was quick. Within six months she could follow most conversations. Within two years she was dreaming in English.

She married a Swedish-American farmer named Lars Petersen in 1913. They had six children. Mary kept a garden that neighbors came to see — tomatoes the size of softballs, sunflowers that reached the eaves of the house. She said growing things made her feel like she understood the language of the place, even when the words still felt foreign.

In 1948, she ran for the local school board because she was tired of the textbooks being five years out of date. She won by eleven votes. She served three terms and was the reason the county library received its first dedicated children's section. When she died in 1978 at age eighty-seven, the librarian put a sunflower on the desk in her honor.`,
      pdfSource: 'demo'
    }
  ];

  for (const d of demos) {
    index.set(d.id, d);
  }
  indexStatus.ancestorCount = demos.length;
}

function search(query) {
  if (!query) return [];
  const q = query.toLowerCase().trim();
  return Array.from(index.values()).filter(a =>
    a.name.toLowerCase().includes(q) ||
    a.summary.toLowerCase().includes(q)
  );
}

function getById(id) {
  return index.get(id) || null;
}

function getStatus() {
  return { ...indexStatus };
}

module.exports = { buildIndex, search, getById, getStatus };
