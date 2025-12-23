'use client';
import React, { useEffect, useState } from 'react';
import { Pod } from '@/types/office';
import {
  DndContext,
  DragEndEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Users, CheckCircle2, AlertCircle, Wind } from 'lucide-react';

interface Props {
  pods: Pod[];
  onSelectPod: (pod: Pod) => void;
}

function DraggablePod({ pod, onSelectPod }: { pod: Pod; onSelectPod: (pod: Pod) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({ id: pod.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
  };

  // Nordic-inspired color palette with teal/cyan primary and coral accents
  const statusConfig = {
    available: {
      gradient: 'from-cyan-400 to-teal-500',
      shadow: 'shadow-lg shadow-cyan-200/50',
      icon: <CheckCircle2 size={16} className="text-white" />,
      label: 'Available',
    },
    reserved: {
      gradient: 'from-rose-400 to-coral-500',
      shadow: 'shadow-lg shadow-rose-200/50',
      icon: <AlertCircle size={16} className="text-white" />,
      label: 'Reserved',
    },
    cleaning: {
      gradient: 'from-amber-300 to-amber-500',
      shadow: 'shadow-lg shadow-amber-200/50',
      icon: <Wind size={16} className="text-white" />,
      label: 'Cleaning',
    },
    out_of_order: {
      gradient: 'from-slate-400 to-slate-600',
      shadow: 'shadow-lg shadow-slate-200/50',
      icon: <AlertCircle size={16} className="text-white" />,
      label: 'Offline',
    },
  };

  const config = statusConfig[pod.status];

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => {
        if (!isDragging) onSelectPod(pod);
      }}
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !isDragging) {
          e.preventDefault();
          onSelectPod(pod);
        }
      }}
      className={`glass bg-gradient-to-br ${config.gradient} ${config.shadow} p-6 rounded-3xl cursor-grab active:cursor-grabbing transition-all duration-300 hover:scale-105 hover:shadow-2xl group min-h-32 flex flex-col justify-between border-white/40 backdrop-blur-md`}
    >
      <div className="space-y-2">
        <h3 className="text-white font-black text-lg tracking-tight">{pod.name}</h3>
        <p className="text-white/80 text-xs font-semibold uppercase tracking-widest">{pod.model}</p>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-white/20">
        <div className="flex items-center gap-2">
          {config.icon}
          <span className="text-white text-xs font-bold uppercase tracking-wider">{config.label}</span>
        </div>
        <span className="bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 transition-colors">
          <Users size={12} />
          {pod.capacity}P
        </span>
      </div>
    </div>
  );
}

export default function FloorMap({ pods: initialPods, onSelectPod }: Props) {
  const [pods, setPods] = useState(initialPods);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Update internal state when props change (for filtering)
  useEffect(() => {
    setPods(initialPods);
  }, [initialPods]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      distance: 8,
    } as any)
  );

  // Avoid server/client ID mismatches from the drag layer by rendering after mount
  if (!mounted) return null;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setPods((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="glass bg-gradient-to-br from-white/50 via-cyan-50/30 to-teal-50/20 p-8 rounded-3xl border-white/40 backdrop-blur-lg dot-grid relative overflow-hidden">
        <div className="relative z-10 mb-6">
          <p className="text-xs text-slate-600 font-bold uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-teal-500 rounded-full animate-pulse"></span>
            Drag to reorganize • Click and space to select
          </p>
        </div>

        <SortableContext items={pods.map((p) => p.id)} strategy={verticalListSortingStrategy}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
            {pods.map((pod) => (
              <DraggablePod
                key={pod.id}
                pod={pod}
                onSelectPod={onSelectPod}
              />
            ))}
          </div>
        </SortableContext>
      </div>
    </DndContext>
  );
}