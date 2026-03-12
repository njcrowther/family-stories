const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = 'claude-sonnet-4-20250514';

const STORYTELLER_SYSTEM_PROMPT = `You are a warm, gifted storyteller helping families share their history with young children.
Write in a children's book voice — simple sentences, vivid imagery, present-tense when describing scenes.
Stories should be 400–600 words. Begin in the middle of action or a sensory detail.
Never use genealogy jargon. Make the ancestor feel real, not legendary.
End with a one-sentence reflection connecting the ancestor to the child reading.`;

const INDEXING_SYSTEM_PROMPT = `You are a genealogy archivist. Extract structured information from family memory documents.`;

async function extractAncestorsFromText(rawText, filename) {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    system: INDEXING_SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `From the following family memory document (from file: "${filename}"), extract every distinct person mentioned as a primary subject. For each person return a JSON array with objects containing:
- name (full name as written)
- birthYear (string, estimate if needed, or "unknown")
- deathYear (string, estimate if needed, or "unknown")
- summary (one sentence describing who they were and what made them notable)
- excerpt (the most significant 100-150 word passage about them from the document)

Return ONLY a valid JSON array, no other text.

Document text:
${rawText.slice(0, 8000)}`
    }]
  });

  const content = message.content[0].text.trim();
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error('No JSON array in response');
  return JSON.parse(jsonMatch[0]);
}

async function extractMomentsFromAncestor(ancestor) {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1500,
    messages: [{
      role: 'user',
      content: `Based on the following genealogy notes about ${ancestor.name}, identify 2 to 4 specific moments or themes that would make a compelling short story for children (ages 6-10) to hear about their ancestor.

For each moment, return a JSON array with objects containing:
- id (unique string like "moment-1", "moment-2")
- title (5 words max, evocative)
- description (one sentence teaser — what the child will discover)
- type ("event" for a specific happening, "profile" for a character portrait/life overview)
- rawExcerpt (brief relevant quote from the source text, or empty string)

Return ONLY a valid JSON array, no other text.

Notes about ${ancestor.name}:
${ancestor.rawText.slice(0, 4000)}`
    }]
  });

  const content = message.content[0].text.trim();
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error('No JSON array in response');
  return JSON.parse(jsonMatch[0]);
}

function buildStoryPrompt(ancestor, moment, storyType) {
  const storyTypeDirection = storyType === 'profile'
    ? 'Write an Ancestor Profile: give an overview of their life arc, character, and the values they lived by.'
    : `Write an Event Story focused on this specific moment: "${moment.title}". Illuminate one specific scene, lesson, value, or humor it reveals.`;

  return `Here are genealogy notes about ${ancestor.name} (${ancestor.birthYear}–${ancestor.deathYear}):

${ancestor.rawText.slice(0, 5000)}

${storyTypeDirection}

${moment.rawExcerpt ? `Focus especially on this passage: "${moment.rawExcerpt}"` : ''}

Write the story now.`;
}

async function streamStory(ancestor, moment, storyType, onDelta, onDone, onError) {
  try {
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: 1200,
      system: STORYTELLER_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildStoryPrompt(ancestor, moment, storyType) }]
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

module.exports = { extractAncestorsFromText, extractMomentsFromAncestor, streamStory };
