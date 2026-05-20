import React from 'react';
import { motion } from 'motion/react';
import { 
  Paperclip, 
  Calendar, 
  User, 
  ChevronLeft, 
  ChevronRight, 
  Trash2, 
  Edit3,
  AlertCircle
} from 'lucide-react';
import { Task, TaskStatus } from '../types';

interface TaskCardProps {
  key?: string | number;
  task: Task;
  isAdmin: boolean;
  onViewDetails: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onMoveStatus: (id: string, newStatus: TaskStatus) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
}

export default function TaskCard({ 
  task, 
  isAdmin, 
  onViewDetails, 
  onEdit, 
  onDelete, 
  onMoveStatus,
  onDragStart
}: TaskCardProps) {
  
  // Custom status workflow transitions
  const getPrevStatus = (status: TaskStatus): TaskStatus | null => {
    switch (status) {
      case 'in_progress': return 'backlog';
      case 'review': return 'in_progress';
      case 'done': return 'review';
      default: return null;
    }
  };

  const getNextStatus = (status: TaskStatus): TaskStatus | null => {
    switch (status) {
      case 'backlog': return 'in_progress';
      case 'in_progress': return 'review';
      case 'review': return 'done';
      default: return null;
    }
  };

  // Find the first image attachment to display as a visual preview
  const imageAttachment = task.attachments?.find(a => a.type.startsWith('image/'));

  const prevStatus = getPrevStatus(task.status);
  const nextStatus = getNextStatus(task.status);

  // Status human-readable mapping
  const statusLabels: Record<TaskStatus, string> = {
    backlog: 'Backlog',
    in_progress: 'In Progress',
    review: 'Review',
    done: 'Done'
  };

  // Border and Priority styling
  const priorityStyles = {
    high: 'bg-rose-50 text-rose-800 border-rose-200 ring-rose-300',
    medium: 'bg-amber-50 text-amber-800 border-amber-200 ring-amber-300',
    low: 'bg-zinc-100 text-zinc-800 border-zinc-200 ring-zinc-200'
  };

  // Due date warnings
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <motion.div
      layout
      draggable={isAdmin}
      onDragStart={(e) => onDragStart(e, task.id)}
      whileHover={{ y: -2, scale: 1.01 }}
      className={`bg-white border-2 border-zinc-200 hover:border-zinc-950 p-4 rounded-xl shadow-[0_4px_12px_rgba(9,9,11,0.04)] hover:shadow-[0_8px_24px_rgba(9,9,11,0.1)] transition-all relative ${
        isAdmin ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      }`}
      onClick={() => onViewDetails(task)}
    >
      {/* Visual Image Thumbnail Preview */}
      {imageAttachment && (
        <div className="w-full h-32 mb-3.5 rounded-lg overflow-hidden border border-zinc-100 bg-zinc-50 relative group">
          <img 
            src={imageAttachment.dataUrl} 
            alt={imageAttachment.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-1 px-2.5">
            <span className="font-mono text-[9px] text-white/90 truncate block">
              {imageAttachment.name}
            </span>
          </div>
        </div>
      )}

      {/* Priority & Quick Details */}
      <div className="flex justify-between items-center gap-2 mb-2.5">
        <span className={`text-[9px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${priorityStyles[task.priority]}`}>
          {task.priority} Priority
        </span>
        
        {task.dueDate && (
          <span className={`text-[10px] font-mono flex items-center gap-1 ${isOverdue ? 'text-rose-600 font-bold' : 'text-zinc-500'}`}>
            <Calendar className="w-3 h-3 text-zinc-400" />
            {task.dueDate}
            {isOverdue && <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 animate-ping" />}
          </span>
        )}
      </div>

      {/* Title */}
      <h4 className="font-sans font-extrabold text-[15px] text-zinc-900 tracking-tight leading-snug line-clamp-2 mb-1.5 hover:text-emerald-700 transition-colors">
        {task.title}
      </h4>

      {/* Description Snippet */}
      {task.description && (
        <p className="text-xs text-zinc-500 line-clamp-2 font-sans mb-3.5 pr-1 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Task Footer Meta Info */}
      <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
        <span className="text-[11px] font-mono text-zinc-600 flex items-center gap-1.5 max-w-[130px] truncate" title={task.assignee}>
          <div className="w-4 h-4 rounded-full bg-zinc-100 flex items-center justify-center border border-zinc-200 text-[9px] font-bold text-zinc-500 shrink-0">
            {task.assignee ? task.assignee.charAt(0).toUpperCase() : '?'}
          </div>
          {task.assignee || 'Unassigned'}
        </span>

        {/* Attachments & Actions Counter */}
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          {task.attachments && task.attachments.length > 0 && (
            <span className="text-[11px] font-mono text-zinc-500 flex items-center gap-0.5 bg-zinc-50 px-1.5 py-0.5 border border-zinc-100 rounded" title={`${task.attachments.length} local attachment(s)`}>
              <Paperclip className="w-3 h-3 text-zinc-400" />
              {task.attachments.length}
            </span>
          )}

          {/* Quick Operations Button Block for Admins */}
          {isAdmin && (
            <div className="flex items-center gap-1 ml-1">
              <button
                onClick={() => onEdit(task)}
                className="p-1 hover:bg-zinc-100 rounded border border-zinc-200 hover:border-zinc-950 transition-all text-zinc-700"
                title="Edit Task Specs"
              >
                <Edit3 className="w-3 h-3" />
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="p-1 hover:bg-rose-50 hover:text-rose-600 rounded border border-zinc-200 hover:border-rose-400 transition-all text-zinc-700"
                title="Delete Task"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Strict Workflow Bounds Slider Controller - only shown in admin mode for error safety */}
      {isAdmin && (
        <div 
          className="flex items-center justify-between mt-3 pt-2.5 border-t border-zinc-100"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Prevent accidental drag moves using quick-move actions */}
          <button
            disabled={!prevStatus}
            onClick={() => prevStatus && onMoveStatus(task.id, prevStatus)}
            className={`flex items-center gap-0.5 text-[10px] font-mono py-1 px-2 rounded border transition-all ${
              prevStatus 
                ? 'text-zinc-700 border-zinc-200 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-900 cursor-pointer' 
                : 'text-zinc-300 border-zinc-100 bg-zinc-50/50 cursor-not-allowed opacity-40'
            }`}
            title={prevStatus ? `Move to status: ${statusLabels[prevStatus]}` : 'Blocked'}
          >
            <ChevronLeft className="w-3 h-3" />
            Back
          </button>

          <button
            disabled={!nextStatus}
            onClick={() => nextStatus && onMoveStatus(task.id, nextStatus)}
            className={`flex items-center gap-0.5 text-[10px] font-mono py-1 px-2 rounded border transition-all ${
              nextStatus 
                ? 'text-emerald-700 border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50 hover:border-emerald-500 cursor-pointer' 
                : 'text-zinc-300 border-zinc-100 bg-zinc-50/50 cursor-not-allowed opacity-40'
            }`}
            title={nextStatus ? `Move to status: ${statusLabels[nextStatus]}` : 'Done'}
          >
            Next
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </motion.div>
  );
}
