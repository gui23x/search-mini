import React, { DragEvent, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Layout, Settings, Globe } from "lucide-react";
import { WorkspaceCard, WorkspaceCardFormData } from "../types";
import { ThemePreference } from "../constants/themeClasses";
import { DragHandle } from "./DragHandle";

interface WorkspaceSectionProps {
  tc: any;
  currentAppliedTheme: Exclude<ThemePreference, "system">;
  isMonochromeMode: boolean;
  filteredWorkspaceCards: WorkspaceCard[];
  setCardFormData: (data: WorkspaceCardFormData) => void;
  setEditingCardId: (id: string | null) => void;
  setWorkspaceModalOpen: (val: boolean) => void;
  workspaceCards: WorkspaceCard[];
  setWorkspaceCards: React.Dispatch<React.SetStateAction<WorkspaceCard[]>>;
}

const getPinterestPinId = (url: string): string | null => {
  try {
    const parsedUrl = new URL(url);
    if (!/(^|\.)pinterest\.(com|ca|co\.uk|com\.au)$/i.test(parsedUrl.hostname))
      return null;
    return parsedUrl.pathname.match(/\/pin\/(\d+)/)?.[1] ?? null;
  } catch {
    return null;
  }
};

/**
 * Grid contendo os atalhos e cards customizados do Workspace
 */
export const WorkspaceSection: React.FC<WorkspaceSectionProps> = ({
  tc,
  currentAppliedTheme,
  isMonochromeMode,
  filteredWorkspaceCards,
  setCardFormData,
  setEditingCardId,
  setWorkspaceModalOpen,
  workspaceCards,
  setWorkspaceCards,
}) => {
  const draggedCardId = useRef<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const isLightTheme =
    currentAppliedTheme === "light" || currentAppliedTheme === "pastel";

  const moveCard = (targetId: string) => {
    const sourceId = draggedCardId.current;
    draggedCardId.current = null;
    setDropTargetId(null);
    if (!sourceId || sourceId === targetId) return;

    setWorkspaceCards((previous) => {
      const sourceIndex = previous.findIndex((card) => card.id === sourceId);
      const targetIndex = previous.findIndex((card) => card.id === targetId);
      if (sourceIndex < 0 || targetIndex < 0) return previous;
      const reordered = [...previous];
      const [moved] = reordered.splice(sourceIndex, 1);
      reordered.splice(targetIndex, 0, moved);
      return reordered;
    });
  };

  return (
    <motion.div
      layout
      transition={{ layout: { duration: 0.38, ease: [0.25, 1, 0.5, 1] } }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-6xl mt-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredWorkspaceCards.map((card, index) => {
            const pinterestPinId = getPinterestPinId(card.url);
            const dynamicImages =
              card.dynamicImages ?? Boolean(card.imageLight || card.imageDark);
            const image = dynamicImages
              ? (isLightTheme
                  ? card.imageLight || card.imageDark
                  : card.imageDark || card.imageLight) || card.image
              : card.image;
            return (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  layout: { duration: 0.38, ease: [0.25, 1, 0.5, 1] },
                  opacity: { delay: (index % 12) * 0.03 },
                  y: { delay: (index % 12) * 0.03 },
                }}
                onDragOver={(event: DragEvent<HTMLDivElement>) => {
                  event.preventDefault();
                  setDropTargetId(card.id);
                }}
                onDrop={(event: DragEvent<HTMLDivElement>) => {
                  event.preventDefault();
                  moveCard(card.id);
                }}
                onDragLeave={() =>
                  setDropTargetId((current) =>
                    current === card.id ? null : current,
                  )
                }
                className={`group relative cursor-pointer rounded-xl ${dropTargetId === card.id ? "ring-2 ring-blue-400/70" : ""}`}
                onClick={() => {
                  if (card.url)
                    window.open(card.url, "_blank", "noopener,noreferrer");
                }}
              >
                <div
                  className={`relative aspect-video rounded-xl overflow-hidden mb-3 ${tc.videoCardBg} ${tc.videoCardBorder} flex items-center justify-center border`}
                >
                  {pinterestPinId ? (
                    <iframe
                      src={`https://assets.pinterest.com/ext/embed.html?id=${pinterestPinId}`}
                      title={`Pin do Pinterest: ${card.title}`}
                      loading="lazy"
                      className="w-full h-full border-0"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  ) : image ? (
                    <img
                      src={image}
                      alt={card.title}
                      className={`w-full h-full object-cover transition-all duration-100  ${isMonochromeMode ? `${tc.monochromeFilter} ${tc.monochromeFilterHover}` : ""}`}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex flex-col items-center justify-center ${tc.text} opacity-20`}
                    >
                      <Layout className="w-8 h-8 mb-2" />
                      <span className="text-xs">Sem Imagem</span>
                    </div>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCardFormData({
                        title: card.title,
                        url: card.url,
                        icon: card.icon,
                        image: card.image || "",
                        imageLight: card.imageLight || "",
                        imageDark: card.imageDark || "",
                        dynamicImages:
                          card.dynamicImages ??
                          Boolean(card.imageLight || card.imageDark),
                      });
                      setEditingCardId(card.id);
                      setWorkspaceModalOpen(true);
                    }}
                    aria-label={`Configurar card ${card.title}`}
                    className="absolute top-2 right-2 p-2 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 hover:bg-black/70 text-white z-10"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-3 px-1">
                  <DragHandle
                    ariaLabel={`Arrastar card ${card.title}`}
                    buttonTextClass={tc.buttonText}
                    buttonHoverBgClass={tc.buttonHoverBg}
                    onDragStart={(event) => {
                      draggedCardId.current = card.id;
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", card.id);
                    }}
                    onDragEnd={() => {
                      draggedCardId.current = null;
                      setDropTargetId(null);
                    }}
                  />
                  {card.icon ? (
                    <img
                      src={card.icon}
                      alt={card.title}
                      className="w-5 h-5 rounded-md object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-5 h-5 rounded-md flex items-center justify-center bg-black/10">
                      <Globe className="w-3 h-3 opacity-50" />
                    </div>
                  )}
                  <h3
                    className={`text-[0.85rem] font-medium truncate ${tc.videoTitleText} ${tc.videoTitleHoverText}`}
                  >
                    {card.title}
                  </h3>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      {workspaceCards.length === 0 && (
        <div className="mt-10 text-center">
          <p className={`text-[0.85rem] ${tc.text} opacity-50`}>
            Use "add: Nome do Site" na barra de pesquisa para criar um novo card
            no workspace.
          </p>
        </div>
      )}
    </motion.div>
  );
};
