import { useSyncExternalStore } from 'react';
import i18n from '../i18n';

const DEFAULT_TAGS = Object.freeze(['local']);
const ENGLISH_DEFAULT_TAGS = Object.freeze(['français']);

/** Return the baseline recommendation tags for the given language. */
function getDefaultTags(language = i18n.language) {
  return language?.startsWith('en') ? ENGLISH_DEFAULT_TAGS : DEFAULT_TAGS;
}

let recommendedTags = [...getDefaultTags()];
const listeners = new Set();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

/** Deduplicate and trim tag strings while preserving priority order. */
function normalizeTags(tags) {
  const seen = new Set();
  const result = [];
  for (const tag of tags) {
    if (typeof tag !== 'string') continue;
    const trimmed = tag.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return Object.freeze(result);
}

/** Return the current list of recommended item tags. */
export function getRecommendedTags() {
  return recommendedTags;
}

/** Replace active recommended tags with `tags` (falls back to language defaults if empty). */
export function setRecommendedTags(tags) {
  const normalized = normalizeTags(tags);
  recommendedTags = normalized.length > 0 ? normalized : getDefaultTags();
  emit();
  return recommendedTags;
}

/** Alias for `setRecommendedTags` to replace active recommendation tags. */
export function addRecommendedTags(tags) {
  return setRecommendedTags(tags);
}

/** Reset recommendations back to the baseline tags for `language`. */
export function resetRecommendations(language = i18n.language) {
  recommendedTags = [...getDefaultTags(language)];
  emit();
}

// Keep baseline recommendations aligned whenever the user switches language.
i18n.on('languageChanged', (language) => {
  resetRecommendations(language);
});

/** Subscribe to recommendation tag changes (compatible with React useSyncExternalStore). */
export function subscribeRecommendations(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** React hook returning the live list of recommended tags. */
export function useRecommendedTags() {
  return useSyncExternalStore(subscribeRecommendations, getRecommendedTags);
}

/**
 * Score an item against the recommended tags.
 * Earlier tags in `tags` carry higher weight.
 */
export function scoreItemByTags(item, tags = recommendedTags) {
  const itemTags = new Set((item.tags ?? []).map((t) => t.toLowerCase()));
  let score = 0;

  for (let i = 0; i < tags.length; i += 1) {
    const tag = tags[i].toLowerCase();
    if (itemTags.has(tag)) {
      score += tags.length - i;
    }
  }

  return score;
}

/**
 * Return a new array of items with recommended items placed first,
 * ordered by descending match score while preserving relative order for ties.
 */
export function sortItemsByRecommendedTags(items, tags = recommendedTags) {
  if (!Array.isArray(items) || items.length <= 1 || tags.length === 0) {
    return items;
  }

  return items
    .map((item, index) => ({
      item,
      index,
      score: scoreItemByTags(item, tags),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.item);
}
