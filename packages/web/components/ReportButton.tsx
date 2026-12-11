'use client';

import React from 'react';
import { useReportStore } from '@/lib/store/reportStore';
import { useTranslation } from '@/lib/useTranslation';

/**
 * Botón flotante (FAB) para abrir el modal de reporte.
 * Se muestra en la esquina inferior derecha en todas las páginas.
 */
export const ReportButton: React.FC = () => {
  const { t } = useTranslation();
  const { openReportModal } = useReportStore();

  return (
    <button
      type="button"
      onClick={() => openReportModal()}
      title={t('report.buttonTitle')}
      aria-label={t('report.buttonTitle')}
      className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 flex items-center justify-center gap-2 min-w-11 min-h-11 bg-gray-700 hover:bg-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 text-white text-xs font-medium px-3 py-2 rounded-full shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5 group"
    >
      <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
      <span className="hidden sm:inline">{t('report.buttonLabel')}</span>
    </button>
  );
};
