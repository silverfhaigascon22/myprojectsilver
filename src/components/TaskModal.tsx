import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Paperclip, 
  Calendar, 
  User, 
  Plus, 
  Trash2, 
  Download, 
  FileText, 
  Image as ImageIcon, 
  File, 
  AlertCircle,
  Clock,
  Briefcase
} from 'lucide-react';
import { Task, TaskStatus, TaskPriority, TaskAttachment } from '../types';

interface TaskModalProps {
  task: Task | null; // Null means creating a new task
  initialStatus?: TaskStatus;
  isAdmin: boolean;
  onClose: () => void;
  onSave: (task: Task) => void;
}

export default function TaskModal({ task, initialStatus, isAdmin, onClose, onSave }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignee, setAssignee] = useState('');
  const [status, setStatus] = useState<TaskStatus>('backlog');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [attachments, setAttachments] = useState<TaskAttachment[]>([]);
  
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setAssignee(task.assignee);
      setStatus(task.status);
      setPriority(task.priority);
      setDueDate(task.dueDate);
      setAttachments(task.attachments || []);
    } else {
      setTitle('');
      setDescription('');
      setAssignee('');
      setStatus(initialStatus || 'backlog');
      setPriority('medium');
      setDueDate('');
      setAttachments([]);
    }
  }, [task, initialStatus]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task Title is required.');
      return;
    }

    const taskData: Task = {
      id: task ? task.id : `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: title.trim(),
      description: description.trim(),
      assignee: assignee.trim() || 'Unassigned',
      status,
      priority,
      dueDate,
      createdAt: task ? task.createdAt : Date.now(),
      updatedAt: Date.now(),
      attachments,
    };

    onSave(taskData);
  };

  // Drag and drop attachment mechanics
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (isAdmin) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const processFiles = (files: FileList) => {
    setError('');
    
    Array.from(files).forEach((file) => {
      // Limit file size to 10MB to maintain IndexedDB high speed
      if (file.size > 10 * 1024 * 1024) {
        setError(`File "${file.name}" exceeds the 10MB single-upload cap.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newAttachment: TaskAttachment = {
            id: `attach-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: file.name,
            size: file.size,
            type: file.type,
            dataUrl: event.target.result as string,
            uploadedAt: Date.now(),
          };
          setAttachments((prev) => [...prev, newAttachment]);
        }
      };
      reader.onerror = () => {
        setError(`Could not read file "${file.name}".`);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (isAdmin && e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  const deleteAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Convert bytes into clean layout (KB/MB)
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon className="w-4 h-4 text-sky-600" />;
    if (type.includes('pdf')) return <FileText className="w-4 h-4 text-rose-600" />;
    return <File className="w-4 h-4 text-zinc-600" />;
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border-2 border-zinc-950 max-w-2xl w-full shadow-[8px_8px_0px_0px_rgba(9,9,11,1)] overflow-hidden my-8">
        {/* Modal Header */}
        <div className="bg-zinc-950 text-white p-4 flex justify-between items-center border-b-2 border-zinc-950">
          <span className="font-mono text-xs tracking-wider uppercase font-semibold flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-emerald-400" />
            {task ? `Inspection Profile: ${task.id}` : 'Create New task Profile'}
          </span>
          <button 
            onClick={onClose}
            className="text-zinc-400 hover:text-white transition-colors p-1 text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="bg-red-50 border-2 border-red-500 text-red-900 p-3 mb-4 flex gap-2 items-center font-mono text-xs">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form wrapper */}
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* Main Fields Form Column */}
              <div className="md:col-span-2 space-y-4">
                <div>
                  <label className="block font-mono text-[11px] text-zinc-700 font-bold uppercase mb-1">
                    Task Title {isAdmin && <span className="text-rose-500">*</span>}
                  </label>
                  {isAdmin ? (
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Conduct system review audit..."
                      className="border-2 border-zinc-950 w-full px-3 py-2 text-sm focus:outline-none focus:ring-0 font-sans tracking-tight bg-zinc-50 focus:bg-white"
                      disabled={!isAdmin}
                      required
                    />
                  ) : (
                    <div className="text-zinc-900 font-bold text-lg border-b-2 border-zinc-100 pb-1">
                      {title || 'Untitled task'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-zinc-700 font-bold uppercase mb-1">
                    Detailed Specification Description
                  </label>
                  {isAdmin ? (
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Provide thorough descriptions, expectations, and criteria..."
                      rows={5}
                      className="border-2 border-zinc-950 w-full px-3 py-2 text-sm focus:outline-none focus:ring-0 font-sans bg-zinc-50 focus:bg-white resize-none"
                    />
                  ) : (
                    <div className="bg-zinc-50 border border-zinc-200 p-3 min-h-[120px] text-zinc-700 text-sm whitespace-pre-wrap leading-relaxed">
                      {description || <span className="text-zinc-400 italic">No description provided.</span>}
                    </div>
                  )}
                </div>

                {/* Attachments Section */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block font-mono text-[11px] text-zinc-700 font-bold uppercase">
                      Local Safe File Attachments ({attachments.length})
                    </label>
                    <span className="text-[10px] font-mono text-zinc-400">Max 10MB per file</span>
                  </div>

                  {/* Attachment drops */}
                  {isAdmin && (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
                        isDragOver
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-zinc-300 hover:border-zinc-950 bg-zinc-50 hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      <Paperclip className="w-5 h-5 mx-auto mb-1 text-zinc-400" />
                      <p className="font-mono text-xs">
                        {isDragOver ? 'Drop local files here' : 'Drag local file here or Click to select'}
                      </p>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        multiple
                      />
                    </div>
                  )}

                  {/* Attachment items render list */}
                  {attachments.length > 0 ? (
                    <div className="mt-3 border border-zinc-200 divide-y divide-zinc-200 max-h-[160px] overflow-y-auto">
                      {attachments.map((attach) => (
                        <div key={attach.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-zinc-50 transition-colors">
                          <div className="flex items-center gap-2 overflow-hidden mr-3">
                            {getFileIcon(attach.type)}
                            <div className="truncate">
                              <p className="font-mono font-medium truncate text-zinc-800" title={attach.name}>
                                {attach.name}
                              </p>
                              <p className="text-[10px] text-zinc-400 font-mono">
                                {formatBytes(attach.size)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {/* Download Action */}
                            <a
                              href={attach.dataUrl}
                              download={attach.name}
                              referrerPolicy="no-referrer"
                              className="p-1 hover:bg-zinc-100 border border-zinc-200 hover:border-zinc-950 rounded-none text-zinc-700 flex items-center justify-center transition-all"
                              title="Download to Local System"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                            
                            {/* Demolish attachment for Admin */}
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => deleteAttachment(attach.id)}
                                className="p-1 hover:bg-rose-50 hover:text-rose-600 border border-zinc-200 hover:border-rose-400 rounded-none text-zinc-700 flex items-center justify-center transition-all"
                                title="Remove Attachment"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    !isAdmin && (
                      <div className="text-zinc-400 italic text-xs py-2">No attachments listed.</div>
                    )
                  )}
                </div>
              </div>

              {/* Side Parameters Column */}
              <div className="space-y-4 bg-zinc-50 p-4 border border-zinc-200 h-fit">
                <div>
                  <label className="block font-mono text-[10px] text-zinc-600 font-bold uppercase mb-1">
                    Workflow Status
                  </label>
                  {isAdmin ? (
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as TaskStatus)}
                      className="border-2 border-zinc-950 w-full px-2 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-0"
                    >
                      <option value="backlog">Backlog</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="done">Done</option>
                    </select>
                  ) : (
                    <div className="font-mono text-xs font-bold uppercase text-zinc-700 bg-white border border-zinc-300 px-2 py-1 rounded-none text-center">
                      {status.replace('_', ' ')}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-zinc-600 font-bold uppercase mb-1">
                    Assigned Personnel
                  </label>
                  {isAdmin ? (
                    <input
                      type="text"
                      value={assignee}
                      onChange={(e) => setAssignee(e.target.value)}
                      placeholder="e.g. Liam, VP of Tech"
                      className="border-2 border-zinc-950 w-full px-2 py-1.5 text-xs focus:outline-none focus:ring-0 bg-white font-mono"
                    />
                  ) : (
                    <div className="text-xs font-mono text-zinc-700 bg-white border border-zinc-300 px-2 py-1 truncate flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-zinc-400" />
                      {assignee || 'Unassigned'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-zinc-600 font-bold uppercase mb-1">
                    Operational Priority
                  </label>
                  {isAdmin ? (
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as TaskPriority)}
                      className="border-2 border-zinc-950 w-full px-2 py-1.5 text-xs font-mono bg-white focus:outline-none focus:ring-0"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  ) : (
                    <div className={`text-xs font-mono font-bold uppercase border px-2 py-1 text-center rounded-none ${
                      priority === 'high' ? 'bg-rose-50 text-rose-800 border-rose-300' :
                      priority === 'medium' ? 'bg-amber-50 text-amber-800 border-amber-300' :
                      'bg-zinc-100 text-zinc-700 border-zinc-300'
                    }`}>
                      {priority} Operational
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-zinc-600 font-bold uppercase mb-1">
                    Target Due Date
                  </label>
                  {isAdmin ? (
                    <div className="relative font-mono">
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="border-2 border-zinc-950 w-full px-2 py-1 text-xs bg-white focus:outline-none focus:ring-0"
                      />
                    </div>
                  ) : (
                    <div className="text-xs font-mono text-zinc-700 bg-white border border-zinc-300 px-2 py-1 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                      {dueDate || 'No Target Date'}
                    </div>
                  )}
                </div>

                {task && (
                  <div className="pt-2 border-t border-zinc-200 space-y-1 text-[10px] font-mono text-zinc-400">
                    <p className="flex items-center gap-1 leading-none">
                      <Clock className="w-3 h-3" /> Created:{' '}
                      {new Date(task.createdAt).toLocaleString()}
                    </p>
                    <p className="flex items-center gap-1 leading-none">
                      <Clock className="w-3 h-3" /> Updated:{' '}
                      {new Date(task.updatedAt).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Buttons Block */}
            <div className="pt-4 border-t border-zinc-200 flex justify-between items-center bg-zinc-50 -mx-6 -mb-6 p-4">
              <span className="font-mono text-[10px] text-zinc-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {isAdmin ? 'Modify privilege acquired' : 'Viewer access only'}
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-white hover:bg-zinc-100 text-zinc-800 font-mono font-bold text-xs py-2 px-4 border-2 border-zinc-950 active:translate-x-[1px] active:translate-y-[1px] cursor-pointer transition-all"
                >
                  {isAdmin ? 'Cancel' : 'Dismiss'}
                </button>
                {isAdmin && (
                  <button
                    type="submit"
                    className="bg-zinc-950 text-white font-mono font-bold text-xs py-2 px-5 hover:bg-zinc-800 border-2 border-zinc-950 active:translate-x-[1px] active:translate-y-[1px] cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-emerald-400 shrink-0" />
                    Commit and Save
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
