const { extractMomentsFromAncestor } = require('./anthropicClient');

const momentsCache = new Map(); // ancestorId -> Moment[]

async function getMoments(ancestor) {
  if (momentsCache.has(ancestor.id)) {
    return momentsCache.get(ancestor.id);
  }

  const moments = await extractMomentsFromAncestor(ancestor);
  momentsCache.set(ancestor.id, moments);
  return moments;
}

function getCachedMoments(ancestorId) {
  return momentsCache.get(ancestorId) || null;
}

module.exports = { getMoments, getCachedMoments };
