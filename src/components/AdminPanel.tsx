import React, { useState, useEffect } from 'react';
import { 
  X, 
  Settings, 
  Download, 
  Upload, 
  Trash2, 
  ShieldAlert, 
  Database, 
  RefreshCcw, 
  CheckCircle,
  AlertTriangle,
  FileCheck
} from 'lucide-react';
import { 
  exportDatabaseToJson, 
  importDatabaseFromJson, 
  clearAllTasks, 
  factoryResetDatabase, 
  getStorageEstimate,
  StorageEstimateInfo,
  setSetting,
  getSetting 
} from '../utils/db';

interface AdminPanelProps {
  boardName: string;
  onBoardNameChange: (newName: string) => void;
  onRefreshData: () => void;
  onClose: () => void;
}

export default function AdminPanel({ boardName, onBoardNameChange, onRefreshData, onClose }: AdminPanelProps) {
  const [localBoardName, setLocalBoardName] = useState(boardName);
  const [storageInfo, setStorageInfo] = useState<StorageEstimateInfo | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    loadInfo();
  }, []);

  const loadInfo = async () => {
    const est = await getStorageEstimate();
    setStorageInfo(est);
  };

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!localBoardName.trim()) {
      setErrorMsg('Board name cannot be empty.');
      return;
    }
    try {
      await setSetting('boardName', localBoardName.trim());
      onBoardNameChange(localBoardName.trim());
      setSuccessMsg('Board identifier updated successfully.');
    } catch {
      setErrorMsg('Failed to update board identity.');
    }
  };

  // Export JSON Backup
  const handleExportBackup = async () => {
    try {
      setErrorMsg('');
      setSuccessMsg('');
      const jsonStr = await exportDatabaseToJson();
      
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const cleanDate = new Date().toISOString().split('T')[0];
      a.download = `${boardName.toLowerCase().replace(/\s+/g, '-')}-backup-${cleanDate}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setSuccessMsg('Export backup dispatched successfully.');
    } catch {
      setErrorMsg('Export backup operation failed.');
    }
  };

  // Import JSON Backup
  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    setSuccessMsg('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        await importDatabaseFromJson(content);
        setSuccessMsg('External backup parsed & imported successfully.');
        onRefreshData();
        loadInfo();
      } catch (err: any) {
        setErrorMsg(err.message || 'Parser configuration error.');
      }
    };
    reader.onerror = () => {
      setErrorMsg('Read operation disrupted.');
    };
    reader.readAsText(file);
  };

  // Reset/Clear tasks only
  const handleClearAllTasks = async () => {
    try {
      await clearAllTasks();
      setSuccessMsg('Board task workflow cleared (Locked remains active).');
      setConfirmClear(false);
      onRefreshData();
      loadInfo();
    } catch {
      setErrorMsg('Clear operation failed.');
    }
  };

  // Full Database Nuke
  const handleFactoryReset = async () => {
    try {
      await factoryResetDatabase();
      setSuccessMsg('Factory reset completed. System reloading in 2 seconds...');
      setConfirmReset(false);
      setTimeout(() => {
        window.location.reload();
      }, 1800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Factory reset process failed.');
    }
  };

  const formatStorageVal = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    if (mb > 1024) return `${(mb / 1024).toFixed(1)} GB`;
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border-2 border-zinc-950 max-w-lg w-full shadow-[8px_8px_0px_0px_rgba(9,9,11,1)] overflow-hidden">
        {/* Header */}
        <div className="bg-zinc-950 text-white p-4 flex justify-between items-center border-b-2 border-zinc-950">
          <span className="font-mono text-xs uppercase font-semibold flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-400" />
            Control Registry & Data Governance
          </span>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors p-1">
            ×
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[85vh] overflow-y-auto">
          {successMsg && (
            <div className="bg-emerald-50 border-2 border-emerald-500 text-emerald-900 p-3 flex gap-2 items-center font-mono text-xs">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="bg-rose-50 border-2 border-rose-500 text-rose-900 p-3 flex gap-2 items-center font-mono text-xs">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Board Info */}
          <section className="space-y-3 pb-4 border-b border-zinc-200">
            <h3 className="font-mono text-xs uppercase font-bold text-zinc-800 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-zinc-500" />
              Board Configuration
            </h3>
            <form onSubmit={handleUpdateName} className="flex gap-2">
              <input
                type="text"
                value={localBoardName}
                onChange={(e) => setLocalBoardName(e.target.value)}
                placeholder="Secure Business board name"
                className="flex-1 border-2 border-zinc-950 px-3 py-1.5 text-xs focus:outline-none focus:ring-0 font-mono bg-zinc-50 focus:bg-white"
              />
              <button
                type="submit"
                className="bg-zinc-950 text-white font-mono font-bold text-xs px-4 py-1.5 hover:bg-zinc-800 transition-all active:translate-x-[1px] active:translate-y-[1px]"
              >
                Save Name
              </button>
            </form>
          </section>

          {/* Section 2: Storage Health monitor */}
          {storageInfo && (
            <section className="space-y-2 pb-4 border-b border-zinc-200 font-mono">
              <h3 className="text-xs uppercase font-bold text-zinc-800">Local Sandbox Storage Health</h3>
              <div className="p-3 bg-zinc-50 border border-zinc-200 text-xs text-zinc-600 space-y-2">
                <div className="flex justify-between">
                  <span>Usage Space Used:</span>
                  <span className="font-bold">{formatStorageVal(storageInfo.used)} / {formatStorageVal(storageInfo.quota)}</span>
                </div>
                <div className="w-full bg-zinc-200 h-2 border border-zinc-950 rounded-none overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full border-r border-zinc-950" 
                    style={{ width: `${Math.max(1, storageInfo.percent)}%` }}
                  />
                </div>
                <p className="text-[10px] text-zinc-400">
                  All local file attachments are compiled directly in this sandbox storage space.
                </p>
              </div>
            </section>
          )}

          {/* Section 3: Import & Export Operations */}
          <section className="space-y-3 pb-4 border-b border-zinc-200 font-mono">
            <h3 className="text-xs uppercase font-bold text-zinc-800 flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-zinc-500" />
              Enterprise Backups & Migrations
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Backups Export */}
              <button
                onClick={handleExportBackup}
                className="flex items-center justify-center gap-2 border-2 border-zinc-950 hover:bg-zinc-100 p-2.5 text-xs font-bold font-mono transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-[1px] hover:-translate-y-[1px]"
              >
                <Download className="w-4 h-4 text-zinc-700" />
                Export JSON Backup
              </button>

              {/* Backups Import */}
              <label className="flex items-center justify-center gap-2 border-2 border-zinc-950 hover:bg-zinc-100 p-2.5 text-xs font-bold font-mono cursor-pointer transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-[1px] hover:-translate-y-[1px]">
                <Upload className="w-4 h-4 text-zinc-700" />
                <span>Import JSON Backup</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>
            </div>
          </section>

          {/* Section 4: Deep Destruction Destructive Zone */}
          <section className="space-y-3 pt-2">
            <h3 className="text-xs uppercase font-bold text-rose-700 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              Highly Destructive Actions
            </h3>

            <div className="space-y-3">
              {/* Reset board content (tasks only) */}
              <div className="border border-zinc-200 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                <div>
                  <h4 className="font-bold text-zinc-800">Clear All Task Workflows</h4>
                  <p className="text-zinc-500">Deletes every single kanban task and attachment stored locally.</p>
                </div>
                
                {confirmClear ? (
                  <div className="flex gap-2">
                    <button
                      onClick={handleClearAllTasks}
                      className="bg-red-600 text-white hover:bg-red-700 font-bold px-3 py-1.5 border border-red-700 text-[10px] font-mono whitespace-nowrap"
                    >
                      Confirm Wipe
                    </button>
                    <button
                      onClick={() => setConfirmClear(false)}
                      className="bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 px-3 py-1.5 text-[10px] font-mono text-zinc-700"
                    >
                      Refuse
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmClear(true)}
                    className="border border-red-500 text-red-700 hover:bg-red-50 font-bold px-3 py-1.5 text-[10px] whitespace-nowrap shrink-0"
                  >
                    Clear Task Board
                  </button>
                )}
              </div>

              {/* Complete Database Reset (tasks + settings + password) */}
              <div className="border border-zinc-200 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                <div>
                  <h4 className="font-bold text-zinc-800">Complete System Factory Reset</h4>
                  <p className="text-zinc-500">Destroys database sandbox completely. Removes password configuration and reboots app.</p>
                </div>

                {confirmReset ? (
                  <div className="flex gap-2">
                    <button
                      onClick={handleFactoryReset}
                      className="bg-red-600 text-white hover:bg-red-700 font-bold px-3 py-1.5 border border-red-700 text-[10px] font-mono whitespace-nowrap"
                    >
                      Dangerous Reset
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 px-3 py-1.5 text-[10px] font-mono text-zinc-700"
                    >
                      Refuse
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="bg-rose-50 border border-red-500 text-red-700 hover:bg-red-100 font-bold px-3 py-1.5 text-[10px] whitespace-nowrap shrink-0"
                  >
                    Factory Reset DB
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Footer Controls summary */}
          <div className="pt-4 border-t border-zinc-200 flex justify-end">
            <button
              onClick={onClose}
              className="bg-zinc-950 text-white font-mono font-bold text-xs py-2 px-5 hover:bg-zinc-800 active:translate-x-[1.5px] active:translate-y-[1.5px]"
            >
              Close Config Control
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
