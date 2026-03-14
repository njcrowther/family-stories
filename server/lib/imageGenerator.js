/**
 * Image generation via DALL-E 3 (OpenAI).
 * If OPENAI_API_KEY is not set, returns placeholder data.
 */

let openaiClient = null;

function getClient() {
  if (openaiClient) return openaiClient;
  if (!process.env.OPENAI_API_KEY) return null;
  const { OpenAI } = require('openai');
  openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return openaiClient;
}

/**
 * Build a DALL-E 3 prompt for a story image.
 * @param {object} story - { title, content, storyType }
 * @param {object} ancestor - { name, birthYear, deathYear }
 * @param {number} position - 1, 2, or 3
 */
function buildImagePrompt(story, ancestor, position) {
  const era = ancestor?.birthYear
    ? `Set in the ${Math.floor(parseInt(ancestor.birthYear) / 10) * 10}s era.`
    : '';

  const style = 'Warm, illustrated children\'s book art style. Soft watercolor textures, gentle colors. No text or letters in the image.';

  const subjects = {
    1: `A portrait scene: ${ancestor?.name || 'an ancestor'} in their element — the world they lived in. ${era}`,
    2: `A scene from this story about ${ancestor?.name || 'an ancestor'}: "${story.title}". ${era}`,
    3: `A warm, intimate family moment inspired by the story of ${ancestor?.name || 'an ancestor'}. ${era}`,
  };

  return `${subjects[position] || subjects[1]} ${style}`;
}

/**
 * Generate images for a story. Returns array of { url, prompt, position }.
 * Returns placeholders if OpenAI is not configured.
 */
async function generateStoryImages(story, ancestor, count = 2) {
  const client = getClient();

  if (!client) {
    console.log('[imageGenerator] OPENAI_API_KEY not set — returning placeholders');
    return Array.from({ length: count }, (_, i) => ({
      url: null,
      prompt: buildImagePrompt(story, ancestor, i + 1),
      position: i + 1,
      placeholder: true,
    }));
  }

  const results = [];
  for (let i = 0; i < count; i++) {
    const position = i + 1;
    const prompt = buildImagePrompt(story, ancestor, position);
    try {
      const response = await client.images.generate({
        model: 'dall-e-3',
        prompt,
        size: '1024x1024',
        quality: 'standard',
        n: 1,
      });
      results.push({
        url: response.data[0].url,
        prompt,
        position,
        placeholder: false,
      });
    } catch (err) {
      console.error(`[imageGenerator] Error generating image ${position}:`, err.message);
      results.push({ url: null, prompt, position, placeholder: true, error: err.message });
    }
  }

  return results;
}

module.exports = { generateStoryImages, buildImagePrompt };
