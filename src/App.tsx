import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Lock, 
  Unlock, 
  Settings, 
  Plus, 
  Search, 
  Filter, 
  Database,
  RefreshCw,
  FolderOpen,
  CheckSquare,
  ClipboardList,
  Flame,
  UserCheck,
  Sparkles,
  BookOpen,
  ArrowRight,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { Task, TaskStatus, TaskPriority, BoardColumn } from './types';
import { getAllTasks, saveTask, deleteTask, getSetting } from './utils/db';
import PasswordGate from './components/PasswordGate';
import TaskCard from './components/TaskCard';
import TaskModal from './components/TaskModal';
import AdminPanel from './components/AdminPanel';
import Column from './components/Column';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [boardName, setBoardName] = useState('Secure Business Board');
  
  // Modals status
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [initialStatusForNewTask, setInitialStatusForNewTask] = useState<TaskStatus>('backlog');
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const dbTasks = await getAllTasks();
      setTasks(dbTasks);
      
      const savedName = await getSetting<string>('boardName');
      if (savedName) {
        setBoardName(savedName);
      }
    } catch (err) {
      console.error('Database connection disruption on mount.', err);
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setIsAdminPanelOpen(false);
  };

  // Status transitions
  const handleMoveStatus = async (taskId: string, newStatus: TaskStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedTask: Task = {
      ...task,
      status: newStatus,
      updatedAt: Date.now(),
    };

    try {
      await saveTask(updatedTask);
      await loadData();
    } catch (err) {
      alert('Failed to update task position safely.');
    }
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropTask = async (taskId: string, newStatus: TaskStatus) => {
    if (!isAdmin) return;
    await handleMoveStatus(taskId, newStatus);
  };

  const handleSaveTask = async (task: Task) => {
    try {
      await saveTask(task);
      setSelectedTask(null);
      setIsCreatingTask(false);
      await loadData();
    } catch (err) {
      alert('Unable to persist task profile. Check hardware capacities.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this task? This action cannot be undone.')) {
      return;
    }
    try {
      await deleteTask(taskId);
      setSelectedTask(null);
      await loadData();
    } catch (err) {
      alert('Task deletion disrupted.');
    }
  };

  const handleLoadDemoData = async () => {
    // Elegant mock base64 SVG preview image with gradient background
    const sampleImageBase64 = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMjAwIiB2aWV3Qm94PSIwIDAgNDAwIDIwMCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnMSkiLz48ZGVmcz48bGluZWFyR3JhZGllbnQgb3V0ZXI9ImJvdW5kcyIgaWQ9ImcxIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMTBiOTgxIi8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjMDI4NGM3Ii8+PC9saW5lYXRHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iMjAwIiBjeT0iMTAwIiByPSI0NSIgZmlsbD0iI2ZmZmZmZiIgZmlsbC1vcGFjaXR5PSIwLjE1Ii8+PHRleHQgeD0iNTAlIiB5PSI0OCUiIGZpbGw9IiNmZmZmZmYiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNiIgZm9udC13ZWlnaHQ9IjgwMCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+T1BFUkFUSU9OQUwgV0lSRUZSQU1FPC90ZXh0Pjx0ZXh0IHg9IjUwJSIgeT0iNjQlIiBmaWxsPSIjYWFmZmRlIiBmb250LWZhbWlseT0ibW9ub3NwYWNlIiBmb250LXNpemU9IjExIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5WMS4wIC0gU0VDVVJFIExPQ0FMPC90ZXh0Pjwvc3ZnPg==";

    const demoTasks: Task[] = [
      {
        id: 'demo-1',
        title: 'Conduct Sandbox Static Application Security Testing (SAST)',
        description: 'Verify all database stores stay compiled within client-side sandboxes. Ensure zero data transmissions or active external analytics triggers inside configuration layers.',
        assignee: 'David (Security Lead)',
        status: 'done',
        priority: 'high',
        dueDate: new Date(Date.now() - 24 * 3600 * 1000).toISOString().split('T')[0], // Yesterday
        createdAt: Date.now() - 5 * 24 * 3600 * 1000,
        updatedAt: Date.now() - 24 * 3600 * 1000,
        attachments: [],
      },
      {
        id: 'demo-2',
        title: 'Design Client-Side High-Fidelity Board Layouts',
        description: 'Implement soft premium styling borders, high contrast action sliders, filter badges, and reactive drop indications. Inspect image preview and filter interactions here.',
        assignee: 'Sarah (Lead UX)',
        status: 'in_progress',
        priority: 'medium',
        dueDate: new Date(Date.now() + 4 * 24 * 3600 * 1000).toISOString().split('T')[0], // 4 Days out
        createdAt: Date.now() - 2 * 24 * 3600 * 1000,
        updatedAt: Date.now(),
        attachments: [
          {
            id: 'demo-attach-1',
            name: 'ui-mockup-specification.png',
            size: 14500,
            type: 'image/png',
            dataUrl: sampleImageBase64,
            uploadedAt: Date.now(),
          }
        ],
      },
      {
        id: 'demo-3',
        title: 'Migrate State Handler from LocalStorage to IndexedDB',
        description: 'Allows teams to attach large files (PDF specs, layout designs, screenshots) by removing the default 5MB limit. Limit single load sizes to 10MB to maintain high speed.',
        assignee: 'Alex (Core Developer)',
        status: 'backlog',
        priority: 'low',
        dueDate: new Date(Date.now() + 8 * 24 * 3600 * 1000).toISOString().split('T')[0],
        createdAt: Date.now() - 24 * 3600 * 1000,
        updatedAt: Date.now(),
        attachments: [],
      },
      {
        id: 'demo-4',
        title: 'Audit Multi-format Local Decoders Security Standard',
        description: 'Inject multi-file parser testing files. Verify PDF specifications, visual images, and textual logs are handled gracefully in IndexedDB store.',
        assignee: 'Liam (Lead QA)',
        status: 'review',
        priority: 'high',
        dueDate: new Date(Date.now() + 1 * 24 * 3600 * 1000).toISOString().split('T')[0],
        createdAt: Date.now() - 3 * 24 * 3600 * 1000,
        updatedAt: Date.now(),
        attachments: [],
      }
    ];

    try {
      for (const t of demoTasks) {
        await saveTask(t);
      }
      await loadData();
    } catch (e) {
      alert('Failed to pre-set sandbox task values.');
    }
  };

  // Columns specification
  const columns: BoardColumn[] = [
    { 
      id: 'backlog', 
      title: 'Backlog', 
      description: 'Pending operational task items', 
      color: 'slate',
      borderColor: 'border-t-zinc-400', 
      bgColor: 'bg-zinc-50/40' 
    },
    { 
      id: 'in_progress', 
      title: 'In Progress', 
      description: 'Active task operations', 
      color: 'blue',
      borderColor: 'border-t-sky-500', 
      bgColor: 'bg-sky-50/10' 
    },
    { 
      id: 'review', 
      title: 'Review', 
      description: 'Audit & verification stage', 
      color: 'amber',
      borderColor: 'border-t-amber-500', 
      bgColor: 'bg-amber-50/10' 
    },
    { 
      id: 'done', 
      title: 'Done', 
      description: 'Committed and secured task logs', 
      color: 'emerald',
      borderColor: 'border-t-emerald-500', 
      bgColor: 'bg-emerald-50/15' 
    },
  ];

  // Derive assignees for filter listing
  const uniqueAssignees = Array.from(
    new Set(tasks.map((t) => t.assignee).filter((a): a is string => !!a && a !== 'Unassigned'))
  );

  // Filter tasks computed list
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.assignee.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === 'all' || task.assignee === assigneeFilter;

    return matchesSearch && matchesPriority && matchesAssignee;
  });

  // Calculate Column counts
  const getColCount = (status: TaskStatus) => tasks.filter((t) => t.status === status).length;

  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col text-zinc-900 font-sans selection:bg-emerald-200">
      
      {/* Top Professional Security Banner Line */}
      <div className="bg-zinc-950 text-white text-[10px] font-mono py-1.5 px-4 flex justify-between items-center border-b border-zinc-900 leading-none">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span className="tracking-widest uppercase font-semibold">Security Level: Strict Client-Side Isolation</span>
        </div>
        <div className="flex items-center gap-3">
          <span>HOST: LOCAL SANDBOX</span>
          <span className="text-emerald-400">● SECURE</span>
        </div>
      </div>

      {/* Main Corporate Header */}
      <header className="bg-white border-b-2 border-zinc-950 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-zinc-950 text-white p-2 border-2 border-zinc-950 shadow-[2px_2px_0px_0px_rgba(16,185,129,1)]">
            <ClipboardList className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="font-sans font-black text-xl tracking-tight leading-none text-zinc-900 flex items-center gap-2">
              {boardName}
            </h1>
            <p className="text-[10px] font-mono text-zinc-400 mt-1 uppercase tracking-wider">
              Protected Task Workspace
            </p>
          </div>
        </div>

        {/* Security / Admin Mode Toggles */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Mode Status Indicator */}
          <div className={`flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 border-2 border-zinc-950 shadow-[2px_2px_0px_0px_rgba(9,9,11,1)] ${
            isAdmin ? 'bg-emerald-50 text-emerald-950' : 'bg-zinc-100 text-zinc-700'
          }`}>
            <span className={`w-2.5 h-2.5 rounded-full ${isAdmin ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'}`} />
            <span className="font-bold uppercase tracking-wider">
              {isAdmin ? 'Admin Mode (Edit Authorized)' : 'Read-Only Mode'}
            </span>
          </div>

          {/* Admin Toggle Access Button */}
          {isAdmin ? (
            <div className="flex gap-2">
              <button
                onClick={() => setIsAdminPanelOpen(true)}
                className="bg-white hover:bg-zinc-100 text-zinc-900 font-mono font-bold text-xs py-1.5 px-3 border-2 border-zinc-950 shadow-[2px_2px_0px_0px_rgba(9,9,11,1)] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer transition-all flex items-center gap-1.5"
                title="Management Tools"
              >
                <Settings className="w-3.5 h-3.5 text-zinc-700" />
                Registry Controls
              </button>

              <button
                onClick={handleLogout}
                className="bg-zinc-950 text-white font-mono font-bold text-xs py-1.5 px-3 border-2 border-zinc-950 hover:bg-zinc-800 transition-all flex items-center gap-1.5 cursor-pointer"
                title="Lock administrative mode"
              >
                <Lock className="w-3.5 h-3.5 text-rose-400" />
                Lock Board
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="bg-zinc-950 text-white font-mono font-bold text-xs py-1.5 px-4 border-2 border-zinc-950 hover:bg-zinc-800 shadow-[2px_2px_0px_0px_rgba(9,9,11,1)] active:translate-x-[1px] active:translate-y-[1px] transition-all flex items-center gap-1.5 cursor-pointer"
              title="Unlock to add, edit or move tasks"
            >
              <Unlock className="w-3.5 h-3.5 text-emerald-400" />
              Unlock Admin
            </button>
          )}
        </div>
      </header>

      {/* Collapsible Stats Summary Panel with Visual Progress */}
      <div className="bg-zinc-50 border-b border-zinc-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6 text-xs font-mono">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-emerald-600" />
            <span>Workspace Density: <strong className="text-zinc-900">{tasks.length} {tasks.length === 1 ? 'Task' : 'Tasks'}</strong></span>
          </div>
          
          {/* Dynamic Completion Progress Bar */}
          {tasks.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-zinc-500">Board Progress:</span>
              <div className="w-32 bg-zinc-200 h-2 rounded-full overflow-hidden border border-zinc-300">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: `${Math.round((getColCount('done') / tasks.length) * 100)}%` }}
                />
              </div>
              <strong className="text-zinc-900">
                {Math.round((getColCount('done') / tasks.length) * 100)}% Complete
              </strong>
            </div>
          )}

          <div className="hidden md:flex items-center gap-4 text-[11px] text-zinc-500 divide-x divide-zinc-200">
            <span className="pl-0 text-amber-700">Backlog ({getColCount('backlog')})</span>
            <span className="pl-3 text-sky-700">Active ({getColCount('in_progress')})</span>
            <span className="pl-3 text-indigo-700">Audit ({getColCount('review')})</span>
            <span className="pl-3 text-emerald-700">Complete ({getColCount('done')})</span>
          </div>
        </div>

        {/* Local Storage System Diagnostics */}
        <div className="flex items-center justify-between sm:justify-end gap-4 text-[11px] font-mono">
          <div className="flex items-center gap-1.5 text-zinc-500 bg-zinc-100 border border-zinc-200 rounded px-2.5 py-1">
            <Database className="w-3.5 h-3.5 text-zinc-400" />
            <span>Sandbox IDB Cache: <strong className="text-zinc-700">Operational</strong></span>
          </div>

          <button 
            onClick={loadData}
            className="p-1 px-2 hover:bg-zinc-200/60 rounded transition-all text-zinc-600 hover:text-zinc-900 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider cursor-pointer"
            title="Perform manual sync with IndexedDB cache"
          >
            <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
            Sync
          </button>
        </div>
      </div>

      {/* Toolbar / Advanced Filters Container */}
      <section className="bg-white border-b border-zinc-200 p-4 px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        
        {/* Search Input */}
        <div className="relative max-w-sm w-full">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search specs, title, assignee name..."
            className="pl-9.5 pr-8 py-2 w-full text-xs font-sans rounded-lg border border-zinc-300 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-950 bg-zinc-50/50 focus:bg-white transition-all shadow-sm"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-zinc-400 hover:text-zinc-700"
            >
              Clear
            </button>
          )}
        </div>

        {/* Clean Interactive Visual Filter Chips & Badges */}
        <div className="flex flex-wrap items-center gap-5 text-xs">
          
          {/* Priority Chips Selection block */}
          <div className="flex items-center gap-2">
            <span className="text-zinc-500 font-mono text-[11px] uppercase tracking-wider">Priority:</span>
            <div className="flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-200">
              {(['all', 'high', 'medium', 'low'] as const).map((p) => {
                const isActive = priorityFilter === p;
                const labels: Record<string, string> = {
                  all: 'All',
                  high: '🔴 High',
                  medium: '🟡 Medium',
                  low: '⚪ Low'
                };
                return (
                  <button
                    key={p}
                    onClick={() => setPriorityFilter(p)}
                    className={`px-3 py-1 text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-white text-zinc-950 shadow-[0_1px_3px_rgba(0,0,0,0.05)] font-bold' 
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    {labels[p]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unique Assignee Chips Circle Selection */}
          <div className="flex items-center gap-2">
            <span className="text-zinc-500 font-mono text-[11px] uppercase tracking-wider">Assignee:</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => setAssigneeFilter('all')}
                className={`px-3 py-1 text-[11px] font-medium rounded-lg border transition-all cursor-pointer ${
                  assigneeFilter === 'all'
                    ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                    : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                Everyone
              </button>
              {uniqueAssignees.map((assignee: string) => {
                const isActive = assigneeFilter === assignee;
                return (
                  <button
                    key={assignee}
                    onClick={() => setAssigneeFilter(assignee)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                        : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold shrink-0 ${
                      isActive ? 'bg-emerald-800 text-white' : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
                    }`}>
                      {assignee.charAt(0).toUpperCase()}
                    </div>
                    {assignee}
                  </button>
                );
              })}
            </div>
          </div>

          {(priorityFilter !== 'all' || assigneeFilter !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setPriorityFilter('all');
                setAssigneeFilter('all');
                setSearchQuery('');
              }}
              className="text-[11px] font-mono font-bold text-rose-600 hover:text-rose-800 bg-rose-50 border border-rose-100 px-2 py-1 rounded hover:bg-rose-100 transition-all cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </section>

      {/* Multi-Column Main Kanban Board Workspace */}
      <main className="flex-1 p-6 overflow-x-auto min-w-[1024px]">
        
        {/* Onboarding Welcome Guide Card Banner */}
        {tasks.length === 0 && (
          <div className="mb-6 bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50 border border-teal-200/80 p-6 rounded-2xl shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="bg-emerald-600 text-white p-1.5 rounded-lg shrink-0">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <h2 className="font-sans font-black text-lg text-zinc-900 tracking-tight">
                    Welcome to Your Secure Workspace Board!
                  </h2>
                </div>
                <p className="text-zinc-600 text-xs font-sans max-w-2xl leading-relaxed">
                  This board runs on an <strong>encrypted local-first architecture</strong>, persisting everything in your browser's IndexedDB cache. Attach high-fidelity PNG mockups, track priorities, and manage status cards instantly.
                </p>
                <div className="flex items-center gap-6 pt-1 text-[11px] font-mono text-zinc-500">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-emerald-600" />
                    Strict Privacy Mode
                  </span>
                  <span className="flex items-center gap-1">
                    <Database className="w-3.5 h-3.5 text-blue-600" />
                    IndexedDB Verified
                  </span>
                  <span className="flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-indigo-500" />
                    Password Secured
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <button
                  onClick={handleLoadDemoData}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-sans font-bold text-xs px-4 py-2.5 rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-2 group"
                >
                  <Sparkles className="w-4 h-4 text-emerald-300 group-hover:rotate-12 transition-transform" />
                  Initialize Professional Demo Board
                  <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-0.5 transition-transform" />
                </button>
                
                {!isAdmin && (
                  <button
                    onClick={() => setIsPasswordModalOpen(true)}
                    className="bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 font-sans font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <Unlock className="w-4 h-4 text-zinc-400" />
                    Unlock Admin Access
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-4 gap-6 h-full items-start">
          
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter((t) => t.status === column.id);

            return (
              <div key={column.id} className="h-full">
                <Column
                  column={column}
                  tasks={columnTasks}
                  isAdmin={isAdmin}
                  onAddTask={(status) => {
                    setInitialStatusForNewTask(status);
                    setIsCreatingTask(true);
                  }}
                  onDropTask={handleDropTask}
                >
                  <div className="space-y-4">
                    {columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isAdmin={isAdmin}
                        onViewDetails={(t) => setSelectedTask(t)}
                        onEdit={(t) => setSelectedTask(t)}
                        onDelete={(id) => { handleDeleteTask(id); }}
                        onMoveStatus={(id, newStatus) => { handleMoveStatus(id, newStatus); }}
                        onDragStart={handleDragStart}
                      />
                    ))}
                  </div>
                </Column>
              </div>
            );
          })}
          
        </div>
      </main>

      {/* Main Board Footer Disclaimer */}
      <footer className="bg-white border-t border-zinc-300 p-4 text-center text-[10px] font-mono text-zinc-400">
        <div>
          SECURE ENCRYPTED LOCAL WORKSPACE — ALL REVIEWS, TASKS, AND BASE64 ATTACHMENTS ARE SAVED CLIENT-SIDE VIA INDEXEDDB. NO REMOTE TELEMETRY LOGS OR SERVER CLOUD SYNC.
        </div>
      </footer>

      {/* Modals & Gates rendering */}

      {/* Password unlock Modal */}
      {isPasswordModalOpen && (
        <PasswordGate
          onUnlock={(unlocked) => setIsAdmin(unlocked)}
          onClose={() => setIsPasswordModalOpen(false)}
          isAdmin={isAdmin}
        />
      )}

      {/* Admin Panel Configuration Modal */}
      {isAdminPanelOpen && (
        <AdminPanel
          boardName={boardName}
          onBoardNameChange={(newName) => setBoardName(newName)}
          onRefreshData={loadData}
          onClose={() => setIsAdminPanelOpen(false)}
        />
      )}

      {/* Task Creation Modal */}
      {isCreatingTask && (
        <TaskModal
          task={null}
          initialStatus={initialStatusForNewTask}
          isAdmin={isAdmin}
          onClose={() => setIsCreatingTask(false)}
          onSave={handleSaveTask}
        />
      )}

      {/* Task Detail / Editing Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          isAdmin={isAdmin}
          onClose={() => setSelectedTask(null)}
          onSave={handleSaveTask}
        />
      )}

    </div>
  );
}
