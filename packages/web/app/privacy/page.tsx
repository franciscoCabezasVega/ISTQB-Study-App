'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/Card';
import { useTranslation } from '@/lib/useTranslation';

const REPO_URL = 'https://github.com/franciscoCabezasVega/istqb-study-app';
const SECTIONS = [
  's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12',
] as const;
// Secciones cuyo texto termina en «…repositorio:» y llevan el enlace al final.
const LINK_SECTIONS: ReadonlySet<string> = new Set(['s1', 's10']);

export default function PrivacyPage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-3xl mx-auto" suppressHydrationWarning>
      <Card className="min-h-0">
        <h1 className="font-display text-3xl font-bold mb-2 text-gray-800 dark:text-gray-100">
          {t('legal.privacy.title')}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{t('legal.updated')}</p>
        <p className="text-gray-600 dark:text-gray-300 mb-6">{t('legal.privacy.intro')}</p>
        {SECTIONS.map((s) => (
          <section key={s} className="mb-6">
            <h2 className="font-display text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">
              {t(`legal.privacy.${s}Title`)}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              {t(`legal.privacy.${s}Body`)}
              {LINK_SECTIONS.has(s) && (
                <>
                  {' '}
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 underline"
                  >
                    {REPO_URL}
                  </a>
                </>
              )}
            </p>
          </section>
        ))}
        <Link href="/" className="text-blue-600 dark:text-blue-400 underline">
          {t('legal.back')}
        </Link>
      </Card>
    </div>
  );
}
