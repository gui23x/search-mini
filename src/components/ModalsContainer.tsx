import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  Database,
  Download,
  Globe,
  Layout,
  LoaderCircle,
  Music2,
  Palette,
  StickyNote,
  Upload,
  X,
} from "lucide-react";
import { WorkspaceCard, WorkspaceCardFormData } from "../types";
import { ThemePreference } from "../constants/themeClasses";

const quickGuideSections = [
  {
    title: "Web",
    icon: Globe,
    description:
      "Pesquise na web usando Google, DuckDuckGo, Brave ou Bing. Escolha o buscador no submenu Web.",
    tips: [
      "Ative Tradução automática para traduzir consultas entre português e inglês.",
      "Digite operações como 12 × (3 + 2) para ver o resultado enquanto escreve.",
      "Digite um valor como R$ 25 ou $ 25 para consultar a conversão em dólares, euros e libras.",
    ],
  },
  {
    title: "Música",
    icon: Music2,
    description:
      "Monte uma playlist com links de vídeos ou músicas do YouTube. Cole uma URL na barra e pressione Enter ou o botão +.",
    tips: [
      "Controle a reprodução, avance faixas, altere a ordem arrastando e use repetição ou modo aleatório.",
      "Para vídeos com várias músicas, adicione capítulos a partir da descrição e toque em um capítulo para pular até ele.",
      "Marque as caixas dos capítulos que deseja juntar e clique em Criar corte. Ele vira uma faixa própria na playlist e funciona com repetição e modo aleatório.",
      "Nas configurações, ative o mini player em segundo plano e escolha sua visualização.",
    ],
  },
  {
    title: "Workspace",
    icon: Layout,
    description:
      "Crie uma página inicial com cartões para seus sites favoritos. Digite add: Nome do favorito na barra de busca.",
    tips: [
      "Abra um cartão para visitar o site; use o ícone de configurações para editar nome, endereço, ícone e imagem.",
      "Ative Funcionar como Busca nas configurações para encaminhar outras consultas ao seu buscador web preferido.",
      "O modo monocromático pode ser ligado nas configurações do Workspace.",
    ],
  },
  {
    title: "Notas",
    icon: StickyNote,
    description:
      "Crie notas pelo botão + e edite títulos e textos diretamente nos cartões.",
    tips: [
      "Arraste pela alça do cartão para reorganizar suas notas.",
      "Nas configurações, escolha entre pesquisar títulos ou encaminhar a busca para a web, além de ajustar o tamanho dos campos.",
      "Comece uma linha com - e espaço para transformá-la em um marcador de tarefa.",
    ],
  },
  {
    title: "Aparência",
    icon: Palette,
    description:
      "Escolha Sistema, Claro, Escuro, Preto ou Pastel no submenu Tema. A preferência fica salva neste navegador.",
    tips: [
      "Sistema acompanha a aparência configurada no seu dispositivo.",
      "Algumas sessões, como Workspace e Música, têm opções extras no painel de configurações.",
    ],
  },
  {
    title: "Seus dados",
    icon: Database,
    description:
      "Suas preferências, playlist, cartões e notas ficam salvos neste navegador.",
    tips: [
      "Abra Data → Exportar para baixar ou copiar um backup JSON.",
      "Use Data → Importar para restaurar um backup neste dispositivo.",
    ],
  },
] as const;

interface ModalsContainerProps {
  tc: any;
  currentAppliedTheme: Exclude<ThemePreference, "system">;
  workspaceModalOpen: boolean;
  setWorkspaceModalOpen: (val: boolean) => void;
  cardFormData: WorkspaceCardFormData;
  setCardFormData: React.Dispatch<React.SetStateAction<WorkspaceCardFormData>>;
  workspaceCards: WorkspaceCard[];
  setWorkspaceCards: React.Dispatch<React.SetStateAction<WorkspaceCard[]>>;
  editingCardId: string | null;
  exportDataModalOpen: boolean;
  setExportDataModalOpen: (val: boolean) => void;
  exportDataJson: string;
  quickGuideOpen: boolean;
  setQuickGuideOpen: (val: boolean) => void;
}

/**
 * Agrupamento de modais auxiliares para manter a estrutura do App.tsx simplificada
 */
export const ModalsContainer: React.FC<ModalsContainerProps> = ({
  tc,
  currentAppliedTheme,
  workspaceModalOpen,
  setWorkspaceModalOpen,
  cardFormData,
  setCardFormData,
  workspaceCards,
  setWorkspaceCards,
  editingCardId,
  exportDataModalOpen,
  setExportDataModalOpen,
  exportDataJson,
  quickGuideOpen,
  setQuickGuideOpen,
}) => {
  const [imageUploadError, setImageUploadError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  React.useEffect(() => {
    if (!quickGuideOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQuickGuideOpen(false);
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [quickGuideOpen, setQuickGuideOpen]);

  const handleImageFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    field: "image" | "imageLight" | "imageDark",
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageUploadError("Selecione um arquivo de imagem.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setImageUploadError("A imagem deve ter no máximo 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setImageUploadError("Não foi possível ler esta imagem.");
        return;
      }
      const imageData = reader.result;
      setCardFormData((previous) =>
        field === "image"
          ? { ...previous, image: imageData, imageLight: "", imageDark: "" }
          : { ...previous, image: "", [field]: imageData },
      );
      setImageUploadError("");
    };
    reader.onerror = () => setImageUploadError("Não foi possível ler esta imagem.");
    reader.readAsDataURL(file);
  };
  const isLightTheme = currentAppliedTheme === "light" || currentAppliedTheme === "pastel";
  const toggleDynamicImages = () => {
    setCardFormData((previous) => {
      if (previous.dynamicImages) {
        const activeThemeImage = isLightTheme
          ? previous.imageLight || previous.imageDark
          : previous.imageDark || previous.imageLight;
        return {
          ...previous,
          dynamicImages: false,
          image: activeThemeImage || previous.image,
        };
      }

      const currentImage = previous.image || previous.imageLight || previous.imageDark;
      return {
        ...previous,
        dynamicImages: true,
        image: "",
        imageLight: previous.imageLight || currentImage,
        imageDark: previous.imageDark || currentImage,
      };
    });
  };

  return (
    <>
      <AnimatePresence>
        {quickGuideOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6">
            <motion.button
              type="button"
              aria-label="Fechar guia"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-sm"
              onClick={() => setQuickGuideOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="quick-guide-title"
              aria-describedby="quick-guide-description"
              className={`relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border shadow-2xl ${tc.menuBg} ${tc.menuBorder}`}
            >
              <header className={`flex items-start justify-between gap-4 border-b p-5 sm:p-7 ${tc.settingsDivider}`}>
                <div>
                  <div className={`mb-2 flex items-center gap-2 text-xs font-medium ${tc.settingsLabelText}`}>
                    <BookOpen aria-hidden="true" className="h-4 w-4" />
                    Guia rápido
                  </div>
                  <h2 id="quick-guide-title" className={`text-xl font-bold sm:text-2xl ${tc.text}`}>
                    Conheça o Search Mini
                  </h2>
                  <p id="quick-guide-description" className={`mt-2 max-w-2xl text-sm leading-6 ${tc.buttonText}`}>
                    Um espaço para pesquisar, ouvir música, guardar seus sites favoritos e organizar ideias.
                    Escolha uma sessão no menu ao lado da busca e explore os recursos:
                  </p>
                </div>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setQuickGuideOpen(false)}
                  aria-label="Fechar guia"
                  className={`shrink-0 rounded-xl p-2 transition-colors ${tc.buttonText} ${tc.buttonHoverBg}`}
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </header>

              <div className="overflow-y-auto p-4 sm:p-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  {quickGuideSections.map(({ title, icon: Icon, description, tips }) => (
                    <article
                      key={title}
                      aria-labelledby={`quick-guide-${title.toLowerCase().replace(/\s+/g, "-")}`}
                      className={`rounded-2xl border p-4 sm:p-5 ${tc.videoCardBg} ${tc.videoCardBorder}`}
                    >
                      <div className="mb-3 flex items-center gap-2.5">
                        <span className={`rounded-xl p-2 ${tc.settingsButtonBg} ${tc.text}`}>
                          <Icon aria-hidden="true" className="h-4 w-4" />
                        </span>
                        <h3
                          id={`quick-guide-${title.toLowerCase().replace(/\s+/g, "-")}`}
                          className={`text-sm font-semibold ${tc.text}`}
                        >
                          {title}
                        </h3>
                      </div>
                      <p className={`text-xs leading-5 ${tc.buttonText}`}>{description}</p>
                      <ul className={`mt-3 space-y-2 border-t pt-3 text-xs leading-5 ${tc.settingsDivider} ${tc.buttonText}`}>
                        {tips.map((tip) => (
                          <li key={tip} className="flex gap-2">
                            <span aria-hidden="true" className={`mt-2 h-1 w-1 shrink-0 rounded-full ${tc.text} bg-current`} />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
                <p className={`mt-4 text-center text-[11px] ${tc.settingsLabelText}`}>
                  Dica: seus dados ficam neste navegador. Exporte um backup em Data para guardá-los ou transferi-los.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {workspaceModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setWorkspaceModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl p-6 shadow-2xl ${tc.menuBg} ${tc.menuBorder}`}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className={`text-lg font-bold mb-4 ${tc.text}`}>
                {editingCardId ? "Configurar Card" : "Adicionar página"}
              </h2>
              <div className="space-y-4">
                <div>
                  <label
                    className={`block text-[10px] font-semibold mb-1.5 tracking-wider ${tc.settingsLabelText}`}
                  >
                    Nome
                  </label>
                  <input
                    type="text"
                    value={cardFormData.title}
                    onChange={(e) =>
                      setCardFormData({
                        ...cardFormData,
                        title: e.target.value,
                      })
                    }
                    className={`w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors ${tc.settingsInputBg} ${tc.settingsInputBorder} ${tc.settingsInputFocusBorder} ${tc.text}`}
                  />
                </div>
                <div>
                  <label
                    className={`block text-[10px] font-semibold mb-1.5 tracking-wider ${tc.settingsLabelText}`}
                  >
                    URL do Site
                  </label>
                  <input
                    type="text"
                    value={cardFormData.url}
                    onChange={(e) =>
                      setCardFormData({ ...cardFormData, url: e.target.value })
                    }
                    onBlur={() => {
                      if (!cardFormData.icon && cardFormData.url) {
                        try {
                          let chk = cardFormData.url.startsWith("http")
                            ? cardFormData.url
                            : "https://" + cardFormData.url;
                          setCardFormData((p) => ({
                            ...p,
                            icon: `https://www.google.com/s2/favicons?domain=${new URL(chk).hostname}&sz=128`,
                          }));
                        } catch {}
                      }
                    }}
                    placeholder="https://..."
                    className={`w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors ${tc.settingsInputBg} ${tc.settingsInputBorder} ${tc.settingsInputFocusBorder} ${tc.text}`}
                  />
                  <p className={`mt-1 text-[10px] ${tc.settingsLabelText}`}>
                    Links de pins do Pinterest (/pin/ID) também exibem uma prévia.
                  </p>
                </div>
                <div>
                  <label
                    className={`block text-[10px] font-semibold mb-1.5 tracking-wider ${tc.settingsLabelText}`}
                  >
                    Ícone (URL)
                  </label>
                  <input
                    type="text"
                    value={cardFormData.icon}
                    onChange={(e) =>
                      setCardFormData({ ...cardFormData, icon: e.target.value })
                    }
                    className={`w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors ${tc.settingsInputBg} ${tc.settingsInputBorder} ${tc.settingsInputFocusBorder} ${tc.text}`}
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className={`text-xs font-medium ${tc.text}`}>Modo Dinâmico</p>
                    <p className={`mt-1 text-[10px] ${tc.settingsLabelText}`}>
                      Usar uma imagem diferente em cada tema
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-label="Ativar Modo Dinâmico de imagens"
                    aria-checked={cardFormData.dynamicImages}
                    onClick={toggleDynamicImages}
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${cardFormData.dynamicImages ? tc.settingsToggleBgOn : tc.settingsToggleBgOff}`}
                  >
                    <span
                      className={`absolute top-1 h-3 w-3 rounded-full ${tc.settingsToggleCircleBg} transition-all ${cardFormData.dynamicImages ? "left-[21px]" : "left-1"}`}
                    />
                  </button>
                </div>
                {cardFormData.dynamicImages ? (
                  <>
                    <div className="space-y-3">
                      <label
                        className={`block text-[10px] font-semibold mb-1.5 tracking-wider ${tc.settingsLabelText}`}
                      >
                        Imagem para tema claro/pastel
                      </label>
                      <input
                        type="text"
                        value={cardFormData.imageLight}
                        onChange={(e) =>
                          setCardFormData((previous) => ({
                            ...previous,
                            image: "",
                            imageLight: e.target.value,
                          }))
                        }
                        placeholder="https://... ou importe do computador"
                        className={`w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors ${tc.settingsInputBg} ${tc.settingsInputBorder} ${tc.settingsInputFocusBorder} ${tc.text}`}
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          accept="image/*"
                          aria-label="Importar imagem para tema claro/pastel"
                          onChange={(event) => handleImageFileChange(event, "imageLight")}
                          className="peer sr-only"
                          id="workspace-image-light"
                        />
                        <label
                          htmlFor="workspace-image-light"
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs peer-focus-visible:outline peer-focus-visible:outline-2 ${tc.buttonText} ${tc.buttonHoverBg} transition-colors`}
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Importar imagem do computador
                        </label>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label
                        className={`block text-[10px] font-semibold mb-1.5 tracking-wider ${tc.settingsLabelText}`}
                      >
                        Imagem para tema escuro/preto
                      </label>
                      <input
                        type="text"
                        value={cardFormData.imageDark}
                        onChange={(e) =>
                          setCardFormData((previous) => ({
                            ...previous,
                            image: "",
                            imageDark: e.target.value,
                          }))
                        }
                        placeholder="https://... ou importe do computador"
                        className={`w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors ${tc.settingsInputBg} ${tc.settingsInputBorder} ${tc.settingsInputFocusBorder} ${tc.text}`}
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="file"
                          accept="image/*"
                          aria-label="Importar imagem para tema escuro/preto"
                          onChange={(event) => handleImageFileChange(event, "imageDark")}
                          className="peer sr-only"
                          id="workspace-image-dark"
                        />
                        <label
                          htmlFor="workspace-image-dark"
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs peer-focus-visible:outline peer-focus-visible:outline-2 ${tc.buttonText} ${tc.buttonHoverBg} transition-colors`}
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Importar imagem do computador
                        </label>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <label
                      className={`block text-[10px] font-semibold mb-1.5 tracking-wider ${tc.settingsLabelText}`}
                    >
                      Imagem (URL)
                    </label>
                    <input
                      type="text"
                      value={cardFormData.image}
                      onChange={(e) =>
                        setCardFormData((previous) => ({
                          ...previous,
                          image: e.target.value,
                          imageLight: "",
                          imageDark: "",
                        }))
                      }
                      placeholder="https://..."
                      className={`w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors ${tc.settingsInputBg} ${tc.settingsInputBorder} ${tc.settingsInputFocusBorder} ${tc.text}`}
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        aria-label="Importar imagem do computador"
                        onChange={(event) => handleImageFileChange(event, "image")}
                        className="peer sr-only"
                        id="workspace-image"
                      />
                      <label
                        htmlFor="workspace-image"
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs peer-focus-visible:outline peer-focus-visible:outline-2 ${tc.buttonText} ${tc.buttonHoverBg} transition-colors`}
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Importar imagem do computador
                      </label>
                    </div>
                  </div>
                )}
                <p className={`text-[10px] ${tc.settingsLabelText}`}>
                  Imagens PNG, JPG ou WebP de até 1 MB ficam salvas neste navegador.
                </p>
                {imageUploadError && (
                  <p role="alert" className="text-xs text-red-500">
                    {imageUploadError}
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2 mt-6">
                {editingCardId && (
                  <button
                    onClick={() => {
                      setWorkspaceCards(
                        workspaceCards.filter((c) => c.id !== editingCardId),
                      );
                      setWorkspaceModalOpen(false);
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-medium text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    Remover
                  </button>
                )}
                <button
                  onClick={() => setWorkspaceModalOpen(false)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium ${tc.buttonText} ${tc.buttonHoverBg} transition-colors`}
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    const finalCard: WorkspaceCard = {
                      ...cardFormData,
                      id: editingCardId ?? Date.now().toString(),
                      title: cardFormData.title?.trim() || "Novo Card",
                    };

                    if (editingCardId) {
                      setWorkspaceCards(
                        workspaceCards.map((c) =>
                          c.id === editingCardId ? { ...c, ...finalCard } : c,
                        ),
                      );
                    } else {
                      setWorkspaceCards([...workspaceCards, finalCard]);
                    }

                    setWorkspaceModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-zinc-700 text-white hover:bg-zinc-600 transition-colors"
                >
                  Salvar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {exportDataModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setExportDataModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative w-full max-w-2xl rounded-2xl p-6 shadow-2xl ${tc.menuBg} ${tc.menuBorder}`}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className={`text-lg font-bold mb-4 ${tc.text}`}>
                Exportar Dados
              </h2>
              <textarea
                value={exportDataJson}
                readOnly
                className={`w-full h-64 rounded-lg px-3 py-2 text-sm outline-none transition-colors resize-none font-mono ${tc.settingsInputBg} ${tc.settingsInputBorder} ${tc.settingsInputFocusBorder} ${tc.text}`}
              />
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={() => {
                    setIsDownloading(true);
                    const blob = new Blob([exportDataJson], {
                      type: "application/json",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "search-mini-backup.json";
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                    window.setTimeout(() => setIsDownloading(false), 900);
                  }}
                  disabled={isDownloading}
                  className="p-2.5 rounded-lg text-xs font-medium bg-zinc-700 text-white hover:bg-zinc-600 transition-colors flex items-center justify-center disabled:cursor-wait"
                  title={isDownloading ? "Preparando download..." : "Baixar backup JSON"}
                  aria-label={isDownloading ? "Preparando download" : "Baixar backup JSON"}
                >
                  {isDownloading ? (
                    <LoaderCircle className="w-5 h-5 animate-spin" />
                  ) : (
                    <Download className="w-5 h-5" />
                  )}
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(exportDataJson)
                    }
                    className={`px-4 py-2 rounded-lg text-xs font-medium ${tc.buttonText} ${tc.buttonHoverBg} transition-colors`}
                  >
                    Copiar
                  </button>
                  <button
                    onClick={() => setExportDataModalOpen(false)}
                    className={`px-4 py-2 rounded-lg text-xs font-medium ${tc.buttonText} ${tc.buttonHoverBg} transition-colors`}
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </>
  );
};
