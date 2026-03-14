const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = 'claude-sonnet-4-5';

const STORYTELLER_SYSTEM_PROMPT = `You are a warm, gifted storyteller helping families share their history with young children.
Write in a children's book voice — simple sentences, vivid imagery, present-tense when describing scenes.
Stories should be 400–600 words. Begin in the middle of action or a sensory detail.
Never use genealogy jargon. Make the ancestor feel real, not legendary.
End with a one-sentence reflection connecting the ancestor to the child reading.`;

const EXTRACTION_SYSTEM_PROMPT = `You are a genealogy archivist who identifies compelling story moments in family history documents.`;

/**
 * Extract 2–5 story candidates from a parsed document.
 * @param {string} rawText - full document text
 * @param {object|null} ancestor - { name, birthYear, deathYear } if known
 * @returns {Array<{ title, summary, rawExcerpt, storyType }>}
 */
async function extractStoryCandidates(rawText, ancestor) {
  const ancestorContext = ancestor?.name
    ? `This document is about ${ancestor.name}${ancestor.birthYear ? ` (born ${ancestor.birthYear})` : ''}.`
    : 'This is a family history document.';

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    system: EXTRACTION_SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `${ancestorContext}

Read the following family history document and identify 2 to 5 specific moments or themes that would make compelling short stories for children (ages 6–10) to hear about their ancestor.

For each story candidate, return a JSON array with objects containing:
- title (5 words max, evocative — this becomes the story's title)
- summary (one sentence teaser — what the child will discover)
- rawExcerpt (the key passage from the source text this story is based on, 50–200 words verbatim)
- storyType ("event" for a specific happening or scene, "profile" for a character portrait/life overview)

Prioritize specific moments over general summaries. Favor moments with sensory detail, emotion, or a clear lesson.

Return ONLY a valid JSON array, no other text.

Document:
${rawText.slice(0, 8000)}`
    }]
  });

  const content = message.content[0].text.trim();
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error('No JSON array in response from Claude');
  return JSON.parse(jsonMatch[0]);
}

/**
 * Build the story generation prompt from a candidate + ancestor.
 */
function buildStoryPrompt(candidate, ancestor) {
  const storyTypeDirection = candidate.storyType === 'profile'
    ? 'Write an Ancestor Profile: give an overview of their life arc, character, and the values they lived by.'
    : `Write an Event Story focused on this specific moment: "${candidate.title}". Illuminate one specific scene, lesson, value, or humor it reveals.`;

  const ancestorLine = ancestor?.name
    ? `Here are notes about ${ancestor.name}${ancestor.birthYear ? ` (${ancestor.birthYear}–${ancestor.deathYear || 'present'})` : ''}:`
    : 'Here are notes from a family history document:';

  return `${ancestorLine}

${candidate.rawExcerpt}

${storyTypeDirection}

${candidate.summary ? `Story premise: "${candidate.summary}"` : ''}

Write the story now.`;
}

/**
 * Stream a story to the client via SSE callbacks.
 * @param {object} candidate - { title, summary, rawExcerpt, storyType }
 * @param {object|null} ancestor - { name, birthYear, deathYear }
 */
async function streamStory(candidate, ancestor, onDelta, onDone, onError) {
  try {
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: 1200,
      system: STORYTELLER_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildStoryPrompt(candidate, ancestor) }]
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
        onDelta(event.delta.text);
      }
    }
    onDone();
  } catch (err) {
    onError(err);
  }
}

module.exports = { extractStoryCandidates, streamStory };
