import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  exportBooksToCsv,
  exportIssuedBooksToCsv,
  createBackup,
  parseBackupFile,
  BackupData,
} from '../utils/export';
import { useToast } from '../components/Toast';
import {
  insertBook,
  insertIssuedRecord,
  insertActivityEntry,
  deleteAllBooks,
  deleteAllIssuedRecords,
  deleteAllActivityLog,
} from '../lib/db';

export default function Settings() {
  const { theme, books, issuedRecords, activityLog } = useApp();
  const { showToast } = useToast();
  const isDark = theme === 'dark';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);
  const [importPreview, setImportPreview] = useState<BackupData | null>(null);

  const handleBackupImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportStatus({ type: 'info', message: 'Reading backup file...' });

    try {
      const data = await parseBackupFile(file);
      setImportPreview(data);
      setImportStatus({
        type: 'success',
        message: `Backup file loaded. ${data.books.length} books, ${data.issuedRecords.length} records found.`,
      });
    } catch (err) {
      setImportStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to read backup file',
      });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const confirmImport = async () => {
    if (!importPreview) return;
    setImportStatus({ type: 'info', message: 'Restoring backup to Supabase...' });

    try {
      await deleteAllBooks();
      await deleteAllIssuedRecords();
      await deleteAllActivityLog();

      for (const book of importPreview.books) {
        await insertBook(book);
      }
      for (const record of importPreview.issuedRecords) {
        await insertIssuedRecord(record);
      }
      for (const entry of importPreview.activityLog) {
        await insertActivityEntry(entry);
      }

      showToast('Backup restored successfully', 'success');
      setImportStatus({ type: 'success', message: 'Backup restored! Reloading page...' });
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      setImportStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to restore backup',
      });
    }
  };

  const clearAllData = async () => {
    if (!confirm('Are you sure you want to clear ALL data? This cannot be undone.')) return;
    if (!confirm('This will permanently delete all books, records, and activity logs. Continue?')) return;

    try {
      await deleteAllBooks();
      await deleteAllIssuedRecords();
      await deleteAllActivityLog();

      showToast('All data cleared', 'info');
      setImportStatus({ type: 'success', message: 'All data cleared. Reloading...' });
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      setImportStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to clear data',
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          ⚙️ Settings & Data Management
        </h2>
        <p className={`text-sm mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Export, import, and manage your application data
        </p>
      </div>

      {/* Export Section */}
      <div className={`rounded-2xl border shadow-md overflow-hidden ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <div className={`px-6 py-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
          <h3 className={`font-bold text-base ${isDark ? 'text-white' : 'text-gray-800'}`}>
            📤 Export Data
          </h3>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Download your data as CSV or JSON files
          </p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => { exportBooksToCsv(books); showToast('Books exported as CSV', 'success'); }}
              className={`p-4 rounded-xl border text-left transition-all hover:shadow-md ${
                isDark
                  ? 'bg-gray-700 border-gray-600 hover:border-blue-500'
                  : 'bg-gray-50 border-gray-200 hover:border-blue-400'
              }`}
            >
              <div className="text-2xl mb-2">📚</div>
              <h4 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Book Inventory
              </h4>
              <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {books.length} books as CSV
              </p>
            </button>

            <button
              onClick={() => { exportIssuedBooksToCsv(issuedRecords); showToast('Issued books exported as CSV', 'success'); }}
              className={`p-4 rounded-xl border text-left transition-all hover:shadow-md ${
                isDark
                  ? 'bg-gray-700 border-gray-600 hover:border-blue-500'
                  : 'bg-gray-50 border-gray-200 hover:border-blue-400'
              }`}
            >
              <div className="text-2xl mb-2">📋</div>
              <h4 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Issued Books
              </h4>
              <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {issuedRecords.length} records as CSV
              </p>
            </button>
          </div>

          <button
            onClick={() => { createBackup(books, issuedRecords, activityLog); showToast('Full backup downloaded', 'success'); }}
            className={`w-full p-4 rounded-xl border text-left transition-all hover:shadow-md ${
              isDark
                ? 'bg-blue-900/20 border-blue-800 hover:border-blue-600'
                : 'bg-blue-50 border-blue-200 hover:border-blue-400'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className="text-3xl">💾</div>
              <div>
                <h4 className={`font-bold text-sm ${isDark ? 'text-blue-200' : 'text-blue-900'}`}>
                  Full Backup (JSON)
                </h4>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                  Download all data (books, records, activity) as a single file for backup
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Import Section */}
      <div className={`rounded-2xl border shadow-md overflow-hidden ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <div className={`px-6 py-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
          <h3 className={`font-bold text-base ${isDark ? 'text-white' : 'text-gray-800'}`}>
            📥 Import Data
          </h3>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Restore data from a backup file
          </p>
        </div>
        <div className="p-6 space-y-4">
          <div
            className={`rounded-xl border-2 border-dashed p-8 text-center transition-all cursor-pointer hover:border-blue-400 ${
              isDark
                ? 'border-gray-600 hover:bg-gray-700/50'
                : 'border-gray-300 hover:bg-blue-50/30'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="text-4xl mb-3">📂</div>
            <p className={`font-semibold text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Click to select a backup file
            </p>
            <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              Accepts .json backup files created by this system
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleBackupImport}
              className="hidden"
            />
          </div>

          {importStatus && (
            <div
              className={`p-3 rounded-xl text-sm flex items-center gap-2 ${
                importStatus.type === 'success'
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : importStatus.type === 'error'
                    ? 'bg-red-50 border border-red-200 text-red-700'
                    : 'bg-blue-50 border border-blue-200 text-blue-700'
              }`}
            >
              <span>
                {importStatus.type === 'success' ? '✅' : importStatus.type === 'error' ? '❌' : 'ℹ️'}
              </span>
              {importStatus.message}
            </div>
          )}

          {importPreview && (
            <div className={`rounded-xl p-4 border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
              <h4 className={`font-semibold text-sm mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                Backup Preview
              </h4>
              <div className={`text-xs space-y-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <p>Books: {importPreview.books.length}</p>
                <p>Issued Records: {importPreview.issuedRecords.length}</p>
                <p>Activity Log: {importPreview.activityLog.length} entries</p>
                <p>Exported: {new Date(importPreview.exportedAt).toLocaleString()}</p>
              </div>
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => { setImportPreview(null); setImportStatus(null); }}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium ${
                    isDark ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmImport}
                  className="flex-1 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700"
                >
                  Restore This Backup
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className={`rounded-2xl border shadow-md overflow-hidden ${
        isDark ? 'bg-gray-800 border-red-800' : 'bg-white border-red-200'
      }`}>
        <div className={`px-6 py-4 border-b ${isDark ? 'border-red-800' : 'border-red-100'}`}>
          <h3 className={`font-bold text-base ${isDark ? 'text-red-400' : 'text-red-600'}`}>
            ⚠️ Danger Zone
          </h3>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Clear All Data
              </h4>
              <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Permanently delete all books, records, and activity logs
              </p>
            </div>
            <button
              onClick={clearAllData}
              className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-all"
            >
              Clear Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
