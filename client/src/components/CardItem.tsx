import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Card, DragInfo } from '../types';
import { timeAgo } from '../utils';

export function CardFace({ card, overlay, remoteDrag }: { card: Card; overlay?: boolean; remoteDrag?: DragInfo }) {
  return (
    <div className={`card ${overlay ? 'overlay' : ''} ${remoteDrag ? 'remote' : ''}`} style={{ background: card.color, ['--ring' as string]: remoteDrag?.color }}>
      {remoteDrag && <span className="remote-label" style={{ background: remoteDrag.color }}>{remoteDrag.name} גורר/ת</span>}
      <p className="card-title">{card.title}</p>
      {card.description && <p className="card-desc">{card.description}</p>}
      <div className="card-foot">
        <span>{card.createdBy}</span>
        <span>{timeAgo(card.updatedAt)}</span>
      </div>
    </div>
  );
}

interface Props {
  card: Card;
  disabled: boolean;
  remoteDrag?: DragInfo;
  onOpen: () => void;
}

export default function CardItem({ card, disabled, remoteDrag, onOpen }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id, disabled });
  return (
    <div
      ref={setNodeRef}
      className={`card-wrap ${isDragging ? 'ghost' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !isDragging) onOpen();
        listeners?.onKeyDown?.(e);
      }}
      aria-label={`כרטיס ${card.title}. Enter לפתיחה${disabled ? '' : ', רווח לגרירה'}`}
    >
      <CardFace card={card} remoteDrag={remoteDrag} />
    </div>
  );
}
