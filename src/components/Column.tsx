import React, { useState } from 'react';
import { Plus, HelpCircle } from 'lucide-react';
import { BoardColumn, Task, TaskStatus } from '../types';

interface ColumnProps {
  column: BoardColumn;
  tasks: Task[];
  isAdmin: boolean;
  onAddTask: (status: TaskStatus) => void;
  onDropTask: (taskId: string, newStatus: TaskStatus) => void;
  children: React.ReactNode;
}

export default function Column({ 
  column, 
  tasks, 
  isAdmin, 
  onAddTask, 
  onDropTask, 
  children 
}: ColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  // Drag listeners
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (isAdmin) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!isAdmin) return;
    
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onDropTask(taskId, column.id);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col h-full bg-zinc-50/80 border border-zinc-200/90 rounded-2xl shadow-[0_4px_16px_rgba(9,9,11,0.015)] transition-all relative overflow-hidden ${
        isDragOver && isAdmin
          ? 'ring-2 ring-emerald-500 scale-[1.005] bg-emerald-50/20'
          : ''
      }`}
    >
      {/* Column Header visual indicator */}
      <div className={`p-4 border-b border-zinc-200/80 flex items-center justify-between ${column.borderColor} border-t-[4px]`}>
        <div>
          <h3 className="font-sans font-extrabold text-sm uppercase text-zinc-950 tracking-tight flex items-center gap-1.5 leading-none">
            {column.title}
          </h3>
          <p className="text-[10px] font-mono text-zinc-400 mt-1 leading-none">
            {column.description}
          </p>
        </div>
        
        {/* Count Badge */}
        <span className="font-mono text-[10px] font-bold bg-zinc-200 text-zinc-700 px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>
 
      {/* Add Task button for admins only */}
      {isAdmin && (
        <button
          onClick={() => onAddTask(column.id)}
          className="m-3 p-2.5 bg-white hover:bg-zinc-50 border border-zinc-200 hover:border-zinc-950 text-zinc-800 font-sans font-bold text-xs rounded-xl shadow-[0_2px_6px_rgba(0,0,0,0.04)] hover:shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          title={`Add task profile directly to status: ${column.title}`}
        >
          <Plus className="w-4 h-4 text-emerald-600 shrink-0" />
          Add Task
        </button>
      )}
 
      {/* Cards list container */}
      <div className="flex-1 p-3 overflow-y-auto space-y-3.5 min-h-[420px]">
        {children}
        
        {tasks.length === 0 && (
          <div className="h-32 rounded-xl border border-dashed border-zinc-200 bg-white/50 flex flex-col justify-center items-center text-center p-4">
            <HelpCircle className="w-4 h-4 text-zinc-300 mb-1.5 shrink-0" />
            <span className="font-mono text-[10px] text-zinc-400">Empty Lane</span>
          </div>
        )}
      </div>
    </div>
  );
}
