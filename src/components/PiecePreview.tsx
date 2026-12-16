import React from 'react';
import { BLOCK_COLORS, BlockColor, ShapeDef } from '../game/engine';

interface PiecePreviewProps {
  shape: ShapeDef;
  color: BlockColor;
  cellSize: number;
  gap: number;
  dimmed?: boolean;
  isFloating?: boolean;
}

export const PiecePreview: React.FC<PiecePreviewProps> = ({
  shape,
  color,
  cellSize,
  gap,
  dimmed = false,
  isFloating = false,
}) => {
  const colorStyle = BLOCK_COLORS[color];
  const width = shape.cols * cellSize + Math.max(0, shape.cols - 1) * gap;
  const height = shape.rows * cellSize + Math.max(0, shape.rows - 1) * gap;
  const radius = cellSize >= 20 ? 'rounded-lg' : 'rounded-[6px]';

  return (
    <div
      className={`relative select-none transition-opacity duration-150 ${
        dimmed ? 'opacity-40' : 'opacity-100'
      } ${isFloating ? 'animate-grab-scale origin-center' : ''}`}
      style={{ width, height }}
    >
      {shape.cells.map(([r, c]) => (
        <div
          key={`${r}-${c}`}
          className={`absolute ${radius} ${colorStyle.bgClass} ring-1 ring-inset ring-white/20 ${
            isFloating
              ? 'shadow-[0_12px_24px_rgba(2,6,23,0.42),inset_0_2px_0_rgba(255,255,255,0.44),inset_0_-3px_0_rgba(15,23,42,0.28)]'
              : 'shadow-[0_3px_8px_rgba(2,6,23,0.2),inset_0_2px_0_rgba(255,255,255,0.4),inset_0_-3px_0_rgba(15,23,42,0.26)]'
          }`}
          style={{
            width: cellSize,
            height: cellSize,
            top: r * (cellSize + gap),
            left: c * (cellSize + gap),
          }}
        />
      ))}
    </div>
  );
};
