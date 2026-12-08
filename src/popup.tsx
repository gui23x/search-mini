import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight,
  BookOpen,
  Calculator,
  Copy,
  Languages,
  LayoutGrid,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { NoteCard, WorkspaceCard } from './types';
import { calculateBasicMath, looksLikeMathExpression } from './utils/basicMath';
import './popup.css';

type TranslationDirection = 'pt|en' | 'en|pt';
type PopupSection = 'tools' | 'notes' | 'workspace';
type SiteStorageKey = 'notes' | 'workspaceCards';
type SiteCollections = {
  notes: NoteCard[];
  workspaceCards: WorkspaceCard[];
  error: string | null;
};
type TranslationResponse = {
  responseData?: {
    translatedText?: unknown;
  };
};

type ExtensionPermissionDetails = {
  permissions?: string[];
  origins?: string[];
};
type ExtensionApi = {
  storage: {
    local: {
      get: (keys: string[]) => Promise<Record<string, unknown>>;
      set: (items: Record<string, unknown>) => Promise<void>;
    };
    onChanged: {
      addListener: (
        listener: (changes: Record<string, { newValue?: unknown }>, areaName: string) => void,
      ) => void;
      removeListener: (
        listener: (changes: Record<string, { newValue?: unknown }>, areaName: string) => void,
      ) => void;
    };
  };
  permissions: {
    contains: (details: ExtensionPermissionDetails) => Promise<boolean>;
    request: (details: ExtensionPermissionDetails) => Promise<boolean>;
  };
  tabs: {
    query: (query: { url: string }) => Promise<Array<{ id?: number }>>;
  };
  scripting: {
    executeScript: (details: {
      target: { tabId: number };
      files: string[];
    }) => Promise<Array<{ result?: unknown }>>;
    getRegisteredContentScripts: (filter: { ids: string[] }) => Promise<Array<{ id: string }>>;
    registerContentScripts: (scripts: Array<{
      id: string;
      matches: string[];
      js: string[];
      runAt: 'document_idle';
      persistAcrossSessions: boolean;
    }>) => Promise<void>;
  };
};

const SEARCH_MINI_SITE_URL = 'https://searchmini.vercel.app/';
const SEARCH_MINI_SITE_PERMISSION = 'https://searchmini.vercel.app/*';
const SITE_SYNC_SCRIPT_ID = 'search-mini-data-sync';
const SITE_SYNC_SCRIPT_FILE = 'site-sync.js';
const SITE_COLLECTION_KEYS: SiteStorageKey[] = ['notes', 'workspaceCards'];
const SITE_PERMISSION_REQUEST: ExtensionPermissionDetails = {
  permissions: ['scripting'],
  origins: [SEARCH_MINI_SITE_PERMISSION],
};
const emptySiteCollections: SiteCollections = {
  notes: [],
  workspaceCards: [],
  error: null,
};

const extensionTimestampKey = (key: SiteStorageKey) => `${key}UpdatedAt`;

const getExtensionApi = (): ExtensionApi => {
  const extensionGlobals = globalThis as typeof globalThis & {
    browser?: ExtensionApi;
    chrome?: ExtensionApi;
  };
  const api = extensionGlobals.browser ?? extensionGlobals.chrome;
  if (!api) throw new Error('As APIs de extensão não estão disponíveis neste navegador.');
  return api;
};

const parseStoredArray = (
  value: unknown,
  label: string,
): { items: unknown[]; error: string | null } => {
  if (value === null || value === undefined) return { items: [], error: null };
  if (Array.isArray(value)) return { items: value, error: null };
  if (typeof value !== 'string') {
    return { items: [], error: `Os dados de ${label} têm um formato inválido.` };
  }

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) {
      throw new Error(`O formato salvo de ${label} não é uma lista.`);
    }
    return { items: parsed, error: null };
  } catch (error) {
    console.error(`Não foi possível interpretar os dados de ${label}.`, error);
    return { items: [], error: `Não foi possível ler os dados de ${label}.` };
  }
};

const parseSiteCollections = (value: unknown): SiteCollections => {
  if (typeof value !== 'object' || value === null) {
    return { ...emptySiteCollections, error: 'Não foi possível ler os dados do Search Mini.' };
  }

  const state = value as Record<string, unknown>;
  const storedNotes = parseStoredArray(state.notes, 'Notas');
  const storedWorkspaceCards = parseStoredArray(state.workspaceCards, 'Workspace');
  const notes = storedNotes.items.flatMap((item): NoteCard[] => {
    if (typeof item !== 'object' || item === null) return [];
    const note = item as Record<string, unknown>;
    if (
      typeof note.id !== 'string' ||
      typeof note.title !== 'string' ||
      typeof note.content !== 'string'
    ) return [];
    return [{ id: note.id, title: note.title, content: note.content }];
  });
  const workspaceCards = storedWorkspaceCards.items.flatMap((item): WorkspaceCard[] => {
    if (typeof item !== 'object' || item === null) return [];
    const card = item as Record<string, unknown>;
    if (
      typeof card.id !== 'string' ||
      typeof card.title !== 'string' ||
      typeof card.url !== 'string'
    ) return [];
    return [{
      id: card.id,
      title: card.title,
      url: card.url,
      icon: typeof card.icon === 'string' ? card.icon : '',
      image: typeof card.image === 'string' ? card.image : '',
      ...(typeof card.imageLight === 'string' ? { imageLight: card.imageLight } : {}),
      ...(typeof card.imageDark === 'string' ? { imageDark: card.imageDark } : {}),
      ...(typeof card.dynamicImages === 'boolean' ? { dynamicImages: card.dynamicImages } : {}),
    }];
  });
  const errors = [storedNotes.error, storedWorkspaceCards.error].filter(Boolean);

  return {
    notes,
    workspaceCards,
    error: errors.length > 0 ? errors.join(' ') : null,
  };
};

const getSafeExternalUrl = (value: string): string | null => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
};

function ExtensionPopup() {
  const [section, setSection] = useState<PopupSection>('tools');
  const [translationText, setTranslationText] = useState('');
  const [translationDirection, setTranslationDirection] =
    useState<TranslationDirection>('pt|en');
  const [translatedText, setTranslatedText] = useState('');
  const [translationError, setTranslationError] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [mathExpression, setMathExpression] = useState('');
  const [hasSitePermission, setHasSitePermission] = useState<boolean | null>(null);
  const [siteCollections, setSiteCollections] =
    useState<SiteCollections>(emptySiteCollections);
  const [hasLocalCache, setHasLocalCache] = useState(false);
  const [siteConnectionError, setSiteConnectionError] = useState('');
  const [isRequestingSitePermission, setIsRequestingSitePermission] = useState(false);
  const [isLoadingLocalCache, setIsLoadingLocalCache] = useState(true);
  const [isSiteSyncReady, setIsSiteSyncReady] = useState(false);
  const [notesFilter, setNotesFilter] = useState('');
  const [workspaceFilter, setWorkspaceFilter] = useState('');
  const siteWriteQueue = useRef<Promise<void>>(Promise.resolve());
  const siteTimestamps = useRef<Record<SiteStorageKey, number>>({
    notes: 0,
    workspaceCards: 0,
  });
  const cacheRevision = useRef(0);
  const trimmedTranslationText = translationText.trim();
  const trimmedMathExpression = mathExpression.trim();
  const trimmedNotesFilter = notesFilter.trim().toLocaleLowerCase();
  const trimmedWorkspaceFilter = workspaceFilter.trim().toLocaleLowerCase();
  const mathResult = looksLikeMathExpression(trimmedMathExpression)
    ? calculateBasicMath(trimmedMathExpression)
    : null;
  const filteredNotes = siteCollections.notes.filter((note) =>
    `${note.title} ${note.content}`.toLocaleLowerCase().includes(trimmedNotesFilter),
  );
  const filteredWorkspaceCards = siteCollections.workspaceCards.filter((card) =>
    `${card.title} ${card.url}`.toLocaleLowerCase().includes(trimmedWorkspaceFilter),
  );

  useEffect(() => {
    let cancelled = false;
    const revisionAtStart = cacheRevision.current;
    void (async () => {
      try {
        const cache = await getExtensionApi().storage.local.get([
          ...SITE_COLLECTION_KEYS,
          ...SITE_COLLECTION_KEYS.map(extensionTimestampKey),
        ]);
        if (cancelled || revisionAtStart !== cacheRevision.current) return;
        const collections = parseSiteCollections(cache);
        setSiteCollections(collections);
        setHasLocalCache(SITE_COLLECTION_KEYS.some((key) => Array.isArray(cache[key])));
        setSiteConnectionError(collections.error ?? '');
        siteTimestamps.current = {
          notes: Number(cache.notesUpdatedAt) || 0,
          workspaceCards: Number(cache.workspaceCardsUpdatedAt) || 0,
        };
      } catch (error) {
        if (cancelled) return;
        setSiteConnectionError(
          error instanceof Error
            ? error.message
            : 'Não foi possível carregar os dados locais da extensão.',
        );
      } finally {
        if (!cancelled) setIsLoadingLocalCache(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const api = getExtensionApi();
    const handleStorageChange = (
      changes: Record<string, { newValue?: unknown }>,
      areaName: string,
    ) => {
      if (areaName !== 'local') return;
      for (const key of SITE_COLLECTION_KEYS) {
        const timestampKey = extensionTimestampKey(key);
        if (Object.prototype.hasOwnProperty.call(changes, timestampKey)) {
          siteTimestamps.current[key] = Number(changes[timestampKey].newValue) || 0;
        }
      }

      const hasCollectionChanges = SITE_COLLECTION_KEYS.some((key) =>
        Object.prototype.hasOwnProperty.call(changes, key),
      );
      if (!hasCollectionChanges) return;

      cacheRevision.current += 1;
      setHasLocalCache(true);
      setSiteCollections((current) =>
        parseSiteCollections({
          notes: Object.prototype.hasOwnProperty.call(changes, 'notes')
            ? changes.notes.newValue
            : current.notes,
          workspaceCards: Object.prototype.hasOwnProperty.call(changes, 'workspaceCards')
            ? changes.workspaceCards.newValue
            : current.workspaceCards,
        }),
      );
    };

    api.storage.onChanged.addListener(handleStorageChange);
    return () => api.storage.onChanged.removeListener(handleStorageChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const granted = await getExtensionApi().permissions.contains(SITE_PERMISSION_REQUEST);
        if (!cancelled) setHasSitePermission(granted);
      } catch (error) {
        if (cancelled) return;
        setHasSitePermission(false);
        setSiteConnectionError(
          error instanceof Error
            ? error.message
            : 'Não foi possível verificar o acesso ao Search Mini.',
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsSiteSyncReady(false);
    if (hasSitePermission !== true) return () => {
      cancelled = true;
    };

    void (async () => {
      try {
        const api = getExtensionApi();
        const registeredScripts = await api.scripting.getRegisteredContentScripts({
          ids: [SITE_SYNC_SCRIPT_ID],
        });
        if (!registeredScripts.some((script) => script.id === SITE_SYNC_SCRIPT_ID)) {
          await api.scripting.registerContentScripts([{
            id: SITE_SYNC_SCRIPT_ID,
            matches: [SEARCH_MINI_SITE_PERMISSION],
            js: [SITE_SYNC_SCRIPT_FILE],
            runAt: 'document_idle',
            persistAcrossSessions: true,
          }]);
        }
        const tabs = await api.tabs.query({ url: SEARCH_MINI_SITE_PERMISSION });
        if (cancelled) return;
        await Promise.all(
          tabs.flatMap((tab) =>
            typeof tab.id === 'number'
              ? [api.scripting.executeScript({
                  target: { tabId: tab.id },
                  files: [SITE_SYNC_SCRIPT_FILE],
                })]
              : [],
          ),
        );
        if (!cancelled) {
          setIsSiteSyncReady(true);
        }
      } catch (error) {
        if (cancelled) return;
        setSiteConnectionError(
          error instanceof Error
            ? error.message
            : 'Não foi possível ativar a sincronização com o Search Mini.',
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hasSitePermission]);

  useEffect(() => {
    const controller = new AbortController();
    if (!trimmedTranslationText || trimmedTranslationText.length < 2) {
      setTranslatedText('');
      setTranslationError('');
      setIsTranslating(false);
      return () => controller.abort();
    }

    const timeoutId = window.setTimeout(async () => {
      setIsTranslating(true);
      setTranslatedText('');
      setTranslationError('');

      try {
        const url = new URL('https://api.mymemory.translated.net/get');
        url.searchParams.set('q', trimmedTranslationText);
        url.searchParams.set('langpair', translationDirection);
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`O serviço de tradução respondeu com status ${response.status}.`);
        }

        const data = (await response.json()) as TranslationResponse;
        const result = data.responseData?.translatedText;
        if (typeof result !== 'string' || !result.trim()) {
          throw new Error('O serviço não retornou uma tradução.');
        }
        setTranslatedText(result);
      } catch (error) {
        if (controller.signal.aborted) return;
        setTranslationError(
          error instanceof Error ? error.message : 'Não foi possível traduzir o texto.',
        );
      } finally {
        if (!controller.signal.aborted) setIsTranslating(false);
      }
    }, 500);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [trimmedTranslationText, translationDirection]);

  const handleRequestSitePermission = async () => {
    setIsRequestingSitePermission(true);
    setSiteConnectionError('');
    try {
      const granted = await getExtensionApi().permissions.request(SITE_PERMISSION_REQUEST);
      setHasSitePermission(granted);
      if (!granted) {
        setSiteConnectionError(
          'O acesso não foi concedido. Você pode permitir searchmini.vercel.app nas configurações da extensão.',
        );
      }
    } catch (error) {
      setSiteConnectionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível solicitar acesso à página do Search Mini.',
      );
    } finally {
      setIsRequestingSitePermission(false);
    }
  };

  const persistSiteCollection = (key: SiteStorageKey, value: NoteCard[] | WorkspaceCard[]) => {
    const timestamp = Math.max(Date.now(), siteTimestamps.current[key] + 1);
    siteTimestamps.current[key] = timestamp;
    setHasLocalCache(true);
    const operation = siteWriteQueue.current.then(async () => {
      try {
        await getExtensionApi().storage.local.set({
          [key]: value,
          [extensionTimestampKey(key)]: timestamp,
        });
        setSiteConnectionError('');
      } catch (error) {
        setSiteConnectionError(
          error instanceof Error
            ? error.message
            : 'Não foi possível salvar os dados locais da extensão.',
        );
      }
    });
    siteWriteQueue.current = operation;
  };

  const updateNotes = (nextNotes: NoteCard[]) => {
    setSiteCollections((current) => ({ ...current, notes: nextNotes }));
    persistSiteCollection('notes', nextNotes);
  };

  const updateNote = (id: string, changes: Partial<NoteCard>) => {
    updateNotes(
      siteCollections.notes.map((note) =>
        note.id === id ? { ...note, ...changes } : note,
      ),
    );
  };

  const addNote = () => {
    const emptyNotesCount = siteCollections.notes.filter((note) => !note.content.trim()).length;
    if (emptyNotesCount >= 2) return;
    updateNotes([
      ...siteCollections.notes,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: 'Nova nota',
        content: '',
      },
    ]);
  };

  const removeNote = (id: string) => {
    updateNotes(siteCollections.notes.filter((note) => note.id !== id));
  };

  const siteSyncStatus = () => {
    if (hasSitePermission === null) {
      return <p className="collection-hint" role="status">Dados guardados localmente na extensão.</p>;
    }
    if (!hasSitePermission) {
      return (
        <div className="site-connect">
          <p className="collection-message">
            Suas Notas e Workspace ficam disponíveis neste popup. Ative a sincronização para compartilhar os dados com a homepage.
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={handleRequestSitePermission}
            disabled={isRequestingSitePermission}
          >
            {isRequestingSitePermission ? 'Aguardando…' : 'Ativar sincronização'}
          </button>
        </div>
      );
    }
    if (!isSiteSyncReady) {
      return <p className="collection-hint" role="status">Preparando sincronização com a homepage…</p>;
    }
    return <p className="collection-hint" role="status">Sincronização ativa com a homepage.</p>;
  };

  const handleCopyTranslation = async () => {
    try {
      await navigator.clipboard.writeText(translatedText);
    } catch (error) {
      setTranslationError(
        error instanceof Error ? error.message : 'Não foi possível copiar a tradução.',
      );
    }
  };

  return (
    <main className="popup">
      <header className="popup-header">
        <div className="brand">
          <img src="./favicon.svg" alt="" />
          <span>Search Mini</span>
        </div>
        <div className="header-actions">
          <a
            className="open-new-tab"
            href={SEARCH_MINI_SITE_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Abrir Search Mini em uma nova guia"
            title="Abrir Search Mini"
          >
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </header>

      <nav className="section-tabs" aria-label="Ferramentas da extensão">
        <button
          type="button"
          className={section === 'tools' ? 'section-tab active' : 'section-tab'}
          onClick={() => setSection('tools')}
          aria-pressed={section === 'tools'}
        >
          <Languages size={14} aria-hidden="true" />
          Ferramentas
        </button>
        <button
          type="button"
          className={section === 'notes' ? 'section-tab active' : 'section-tab'}
          onClick={() => setSection('notes')}
          aria-pressed={section === 'notes'}
        >
          <BookOpen size={14} aria-hidden="true" />
          Notas
        </button>
        <button
          type="button"
          className={section === 'workspace' ? 'section-tab active' : 'section-tab'}
          onClick={() => setSection('workspace')}
          aria-pressed={section === 'workspace'}
        >
          <LayoutGrid size={14} aria-hidden="true" />
          Workspace
        </button>
      </nav>

      {section === 'tools' ? (
        <>
          <section className="translation" aria-label="Tradutor">
            <div className="translation-controls">
              <span className="translation-label">Tradutor</span>
              <label className="sr-only" htmlFor="translation-direction">
                Direção da tradução
              </label>
              <select
                id="translation-direction"
                value={translationDirection}
                onChange={(event) =>
                  setTranslationDirection(event.target.value as TranslationDirection)
                }
              >
                <option value="pt|en">Português → English</option>
                <option value="en|pt">English → Português</option>
              </select>
            </div>
            <textarea
              className="translation-input"
              rows={4}
              value={translationText}
              onChange={(event) => {
                setTranslationText(event.target.value);
              }}
              aria-label="Texto para traduzir"
              placeholder="Digite ou cole o texto para traduzir."
              spellCheck
            />
            {isTranslating && (
              <p className="translation-status" aria-live="polite">Traduzindo…</p>
            )}
            {translatedText && !isTranslating && (
              <div className="translation-result">
                <p aria-live="polite">{translatedText}</p>
                <button
                  type="button"
                  onClick={handleCopyTranslation}
                  aria-label="Copiar tradução"
                  title="Copiar tradução"
                >
                  <Copy size={15} aria-hidden="true" />
                </button>
              </div>
            )}
            {translationError && (
              <p className="error-message" role="alert">{translationError}</p>
            )}
          </section>

          <section className="calculator" aria-label="Cálculos rápidos">
            <div className="tool-heading">
              <Calculator size={15} aria-hidden="true" />
              <span>Matemática</span>
            </div>
            <label className="sr-only" htmlFor="math-expression">
              Expressão matemática
            </label>
            <input
              id="math-expression"
              className="calculator-input"
              value={mathExpression}
              onChange={(event) => setMathExpression(event.target.value)}
              placeholder="Ex.: (12 + 8) ÷ 4"
              autoComplete="off"
            />
            {mathResult !== null && (
              <output className="calculator-result" aria-live="polite">
                = {Number(mathResult.toPrecision(12)).toLocaleString()}
              </output>
            )}
          </section>
        </>
      ) : (
        <>
          {siteConnectionError && (
            <p className="error-message" role="alert">{siteConnectionError}</p>
          )}
          {isLoadingLocalCache ? (
            <p className="collection-message" role="status">Carregando dados locais…</p>
          ) : (
            <>
              {siteSyncStatus()}
              {section === 'notes' ? (
              <>
                <div className="collection-toolbar">
                  <label className="sr-only" htmlFor="notes-filter">
                    Buscar nas notas
                  </label>
                  <div className="collection-search">
                    <Search size={15} aria-hidden="true" />
                    <input
                      id="notes-filter"
                      type="search"
                      value={notesFilter}
                      onChange={(event) => setNotesFilter(event.target.value)}
                      placeholder="Buscar notas..."
                    />
                  </div>
                  <button
                    type="button"
                    className="icon-action"
                    onClick={addNote}
                    disabled={siteCollections.notes.filter((note) => !note.content.trim()).length >= 2}
                    aria-label="Adicionar nota"
                    title="Adicionar nota"
                  >
                    <Plus size={17} aria-hidden="true" />
                  </button>
                </div>
                {siteCollections.error && (
                  <p className="error-message" role="alert">{siteCollections.error}</p>
                )}
                <div className="notes-list" aria-label="Lista de notas">
                  {filteredNotes.length > 0 ? filteredNotes.map((note) => (
                    <article className="note-entry" key={note.id}>
                      <div className="note-entry-header">
                        <input
                          value={note.title}
                          onChange={(event) => updateNote(note.id, { title: event.target.value })}
                          aria-label="Título da nota"
                          placeholder="Título"
                        />
                        <button
                          type="button"
                          className="icon-action subtle"
                          onClick={() => removeNote(note.id)}
                          aria-label={`Excluir ${note.title || 'nota'}`}
                          title="Excluir nota"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                      <textarea
                        rows={5}
                        value={note.content}
                        onChange={(event) =>
                          updateNote(note.id, {
                            content: event.target.value.replace(/(^|\n)- /g, '$1○ '),
                          })
                        }
                        aria-label={`Texto da nota ${note.title || 'sem título'}`}
                        placeholder="Escreva sua nota..."
                        spellCheck={false}
                      />
                    </article>
                  )) : (
                    <p className="collection-message">
                      {siteCollections.notes.length === 0
                        ? hasLocalCache
                          ? 'Nenhuma nota ainda. Use + para criar uma.'
                          : hasSitePermission
                            ? 'O cache será preenchido na primeira sincronização com a homepage.'
                            : 'Sem notas locais ainda. Ative a sincronização para importar as notas da homepage.'
                        : 'Nenhuma nota corresponde à busca.'}
                    </p>
                  )}
                </div>
                {siteCollections.notes.filter((note) => !note.content.trim()).length >= 2 && (
                  <p className="collection-hint">Preencha uma nota vazia para adicionar outra.</p>
                )}
                <p className="collection-count">
                  {siteCollections.notes.length} {siteCollections.notes.length === 1 ? 'nota' : 'notas'}
                </p>
              </>
            ) : (
              <>
                <div className="collection-toolbar">
                  <label className="sr-only" htmlFor="workspace-filter">
                    Buscar no Workspace
                  </label>
                  <div className="collection-search">
                    <Search size={15} aria-hidden="true" />
                    <input
                      id="workspace-filter"
                      type="search"
                      value={workspaceFilter}
                      onChange={(event) => setWorkspaceFilter(event.target.value)}
                      placeholder="Buscar favoritos..."
                    />
                  </div>
                </div>
                {siteCollections.error && (
                  <p className="error-message" role="alert">{siteCollections.error}</p>
                )}
                <div className="workspace-list" aria-label="Favoritos do Workspace">
                  {filteredWorkspaceCards.length > 0 ? filteredWorkspaceCards.map((card) => {
                    const safeUrl = getSafeExternalUrl(card.url);
                    const entryContent = (
                      <>
                        {card.icon ? (
                          <img src={card.icon} alt="" className="workspace-icon" />
                        ) : (
                          <span className="workspace-icon fallback">
                            <LayoutGrid size={15} aria-hidden="true" />
                          </span>
                        )}
                        <span className="workspace-entry-text">
                          <span className="workspace-entry-title">{card.title}</span>
                          <span className="workspace-entry-url">{safeUrl ? new URL(safeUrl).hostname : 'Link inválido'}</span>
                        </span>
                        {safeUrl && <ArrowUpRight size={14} aria-hidden="true" />}
                      </>
                    );

                    return safeUrl ? (
                      <a
                        className="workspace-entry"
                        href={safeUrl}
                        target="_blank"
                        rel="noreferrer"
                        key={card.id}
                        title={`Abrir ${card.title}`}
                      >
                        {entryContent}
                      </a>
                    ) : (
                      <div className="workspace-entry disabled" key={card.id}>
                        {entryContent}
                      </div>
                    );
                  }) : (
                    <p className="collection-message">
                      {siteCollections.workspaceCards.length === 0
                        ? hasLocalCache
                          ? 'Nenhum favorito ainda. Adicione sites no Workspace do Search Mini.'
                          : hasSitePermission
                            ? 'O cache será preenchido na primeira sincronização com a homepage.'
                            : 'Sem favoritos locais ainda. Ative a sincronização para importar o Workspace.'
                        : 'Nenhum favorito corresponde à busca.'}
                    </p>
                  )}
                </div>
                <p className="collection-count">
                  {siteCollections.workspaceCards.length} {siteCollections.workspaceCards.length === 1 ? 'favorito' : 'favoritos'}
                </p>
              </>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}

createRoot(document.getElementById('popup-root')!).render(<ExtensionPopup />);
