'use client';

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Estilos por defecto de la tarjeta que ceden cuando el llamador define los suyos
 * (sin dependencias como tailwind-merge): así `bg-blue-50`, `min-h-[140px]` o `p-4`
 * realmente se aplican en lugar de quedar pisados por los valores base.
 */
export function cardDefaults(className = '') {
  const tokens = className.split(/\s+/).filter(Boolean);
  const has = (re: RegExp) => tokens.some((tk) => re.test(tk));
  return {
    bgLight: has(/^bg-/) ? '' : 'bg-white',
    bgDark: has(/^dark:bg-/) ? '' : 'dark:bg-gray-800/90',
    minH: has(/^min-h-/) ? '' : 'min-h-[200px]',
    padding: has(/^p-/) ? '' : 'p-6',
  };
}

export const Card: React.FC<CardProps> = React.memo(({ children, className = '' }) => {
  const { bgLight, bgDark, minH, padding } = cardDefaults(className);

  return (
    <div
      className={`
        ${bgLight} ${bgDark}
        rounded-2xl
        shadow-md dark:shadow-gray-950/30
        border border-gray-100 dark:border-gray-700/50
        ${padding}
        transition-all duration-300
        hover:shadow-xl hover:-translate-y-0.5
        h-full
        flex flex-col
        ${minH}
        backdrop-blur-sm
        ${className}
      `}
      style={{
        contentVisibility: 'auto',
        contain: 'layout style paint',
      }}
    >
      {children}
    </div>
  );
});
