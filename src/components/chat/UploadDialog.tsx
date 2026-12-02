import React, { useEffect } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';

export type UploadDialogStage = 'idle' | 'uploading' | 'done' | 'error';

interface UploadDialogProps {
  stage: UploadDialogStage;
  uploadingFileName: string | null;
  lastImportedTitle: string | null;
  errorMessage: string | null;
  warningMessage?: string | null;
  onUploadMore: () => void;
  onClose: () => void;
}

export const UploadDialog: React.FC<UploadDialogProps> = ({
  stage,
  uploadingFileName,
  lastImportedTitle,
  errorMessage,
  warningMessage,
  onUploadMore,
  onClose,
}) => {
  useEffect(() => {
    if (stage !== 'done' && stage !== 'error') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [stage, onClose]);

  if (stage === 'idle') return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-dialog-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-neutral-950/25 backdrop-blur-[1px] p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white px-8 py-8 shadow-lg">
        {stage === 'uploading' && (
          <div className="flex flex-col items-center text-center py-3">
            <Loader2 className="w-7 h-7 text-neutral-800 animate-spin mb-4" />
            <h2
              id="upload-dialog-title"
              className="text-xl font-semibold text-neutral-900"
            >
              Uploading...
            </h2>
            {uploadingFileName && (
              <p className="mt-2 text-sm text-neutral-500 max-w-xs truncate">
                {uploadingFileName}
              </p>
            )}
          </div>
        )}

        {stage === 'done' && (
          <div className="space-y-6">
            <div>
              <h2
                id="upload-dialog-title"
                className="text-2xl font-semibold text-neutral-900 tracking-tight"
              >
                Done! Upload more?
              </h2>
              {lastImportedTitle && (
                <p className="mt-2 text-sm text-neutral-600">
                  Opened “{lastImportedTitle}” and added it to Old Chats.
                </p>
              )}
              {warningMessage && (
                <p className="mt-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Note: {warningMessage}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                No
              </button>
              <button
                type="button"
                onClick={onUploadMore}
                className="px-6 py-2.5 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
              >
                Yes
              </button>
            </div>
          </div>
        )}

        {stage === 'error' && (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h2
                  id="upload-dialog-title"
                  className="text-lg font-semibold text-neutral-900"
                >
                  Upload could not be completed
                </h2>
                <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                  {errorMessage ??
                    'The selected file could not be read as an exported conversation.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                Close
              </button>
              <button
                type="button"
                onClick={onUploadMore}
                className="px-5 py-2 rounded-full bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Choose Another File
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
