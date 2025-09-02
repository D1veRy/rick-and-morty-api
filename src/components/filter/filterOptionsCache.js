// Кэш для опций фильтров
let filterOptionsCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 минут

export const getFilterOptionsCache = () => {
  if (!filterOptionsCache || !cacheTimestamp) {
    return null;
  }

  const isExpired = Date.now() - cacheTimestamp > CACHE_DURATION;
  if (isExpired) {
    filterOptionsCache = null;
    cacheTimestamp = null;

    return null;
  }

  return filterOptionsCache;
};

export const setFilterOptionsCache = (options) => {
  filterOptionsCache = options;
  cacheTimestamp = Date.now();
};
