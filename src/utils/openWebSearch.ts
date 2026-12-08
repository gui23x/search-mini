import type { SearchEngine } from '../types';

export const openWebSearch = (
  engine: Pick<SearchEngine, 'url'>,
  query: string,
): void => {
  window.open(
    `${engine.url}${encodeURIComponent(query)}`,
    '_blank',
    'noopener,noreferrer',
  );
};
