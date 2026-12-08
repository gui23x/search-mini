(() => {
  const extensionApi = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const marker = 'data-search-mini-sync';
  if (!extensionApi?.storage?.local || !root || root.hasAttribute(marker)) return;
  root.setAttribute(marker, 'true');

  const collectionKeys = ['notes', 'workspaceCards'];
  const siteTimestampKey = (key) => `searchMiniSync:${key}:updatedAt`;
  const extensionTimestampKey = (key) => `${key}UpdatedAt`;

  const readSiteCollection = (key) => {
    const raw = localStorage.getItem(key);
    if (raw === null) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      throw new Error(`O conteúdo local de ${key} não é uma lista.`);
    } catch (error) {
      console.error(`Não foi possível ler ${key} para sincronização.`, error);
      return null;
    }
  };

  const compactCollection = (key, values) => {
    if (!Array.isArray(values)) return [];
    if (key === 'notes') {
      return values.filter((item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.content === 'string',
      );
    }
    return values.flatMap((item) => {
      if (
        !item ||
        typeof item.id !== 'string' ||
        typeof item.title !== 'string' ||
        typeof item.url !== 'string'
      ) return [];
      return [{ id: item.id, title: item.title, url: item.url }];
    });
  };

  const mergeWorkspaceCards = (cachedCards, siteCards) => {
    const siteCardsById = new Map(
      siteCards
        .filter((card) => card && typeof card.id === 'string')
        .map((card) => [card.id, card]),
    );
    return cachedCards.map((card) => {
      const siteCard = siteCardsById.get(card.id);
      return {
        ...(siteCard ?? {}),
        id: card.id,
        title: card.title,
        url: card.url,
        icon: typeof siteCard?.icon === 'string' ? siteCard.icon : '',
        image: typeof siteCard?.image === 'string' ? siteCard.image : '',
      };
    });
  };

  let isSyncing = false;
  const synchronize = async () => {
    if (isSyncing) return;
    isSyncing = true;
    try {
      const extensionData = await extensionApi.storage.local.get(
        collectionKeys.flatMap((key) => [key, extensionTimestampKey(key)]),
      );

      for (const key of collectionKeys) {
        const cachedValues = extensionData[key];
        const cachedExists = Array.isArray(cachedValues);
        const extensionTimestamp = Number(extensionData[extensionTimestampKey(key)]) || 0;
        const storedSiteTimestamp = Number(localStorage.getItem(siteTimestampKey(key))) || 0;
        if (
          cachedExists &&
          storedSiteTimestamp > 0 &&
          extensionTimestamp === storedSiteTimestamp
        ) continue;

        const siteCards = readSiteCollection(key);
        if (siteCards === null) continue;
        const siteValues = compactCollection(key, siteCards);

        if (!cachedExists) {
          const timestamp = storedSiteTimestamp || Date.now();
          await extensionApi.storage.local.set({
            [key]: siteValues,
            [extensionTimestampKey(key)]: timestamp,
          });
          if (!storedSiteTimestamp) {
            localStorage.setItem(siteTimestampKey(key), String(timestamp));
          }
          continue;
        }

        const cachedValuesCompact = compactCollection(key, cachedValues);
        if (extensionTimestamp > storedSiteTimestamp) {
          const valuesToWrite =
            key === 'workspaceCards'
              ? mergeWorkspaceCards(cachedValuesCompact, siteCards)
              : cachedValuesCompact;
          const newValue = JSON.stringify(valuesToWrite);
          localStorage.setItem(key, newValue);
          localStorage.setItem(siteTimestampKey(key), String(extensionTimestamp));
          window.dispatchEvent(
            new StorageEvent('storage', {
              key,
              newValue,
              url: window.location.href,
            }),
          );
          continue;
        }

        const timestamp = storedSiteTimestamp || extensionTimestamp || Date.now();
        if (!storedSiteTimestamp) {
          localStorage.setItem(siteTimestampKey(key), String(timestamp));
        }
        if (
          extensionTimestamp !== timestamp ||
          JSON.stringify(cachedValuesCompact) !== JSON.stringify(siteValues)
        ) {
          await extensionApi.storage.local.set({
            [key]: siteValues,
            [extensionTimestampKey(key)]: timestamp,
          });
        }
      }
    } catch (error) {
      console.error('Não foi possível sincronizar os dados do Search Mini.', error);
    } finally {
      isSyncing = false;
    }
  };

  void synchronize();
  window.setInterval(() => {
    void synchronize();
  }, 1200);
})();
