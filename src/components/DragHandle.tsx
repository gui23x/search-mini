import React from "react";
import { GripVertical } from "lucide-react";

interface DragHandleProps {
  ariaLabel: string;
  buttonTextClass: string;
  buttonHoverBgClass: string;
  onDragStart: React.DragEventHandler<HTMLButtonElement>;
  onDragEnd: React.DragEventHandler<HTMLButtonElement>;
}

export const DragHandle: React.FC<DragHandleProps> = ({
  ariaLabel,
  buttonTextClass,
  buttonHoverBgClass,
  onDragStart,
  onDragEnd,
}) => (
  <div className="group/drag relative">
    <button
      type="button"
      draggable
      onClick={(event) => event.stopPropagation()}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      aria-label={ariaLabel}
      className={`cursor-grab touch-none rounded-md p-1 opacity-45 hover:opacity-100 active:cursor-grabbing ${buttonTextClass} ${buttonHoverBgClass}`}
    >
      <GripVertical className="h-4 w-4" />
    </button>
    <span className="pointer-events-none absolute left-1/2 top-full z-50 mt-2 w-max -translate-x-1/2 rounded-md bg-black px-2 py-1 text-[10px] text-white opacity-0 shadow-lg transition-opacity group-hover/drag:opacity-100">
      Arraste para mover o card
    </span>
  </div>
);
