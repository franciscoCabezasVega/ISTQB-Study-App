import { describe, it, expect } from 'vitest';
import { cardDefaults } from '@/components/Card';

describe('cardDefaults', () => {
  it('aplica fondo, relleno y alto mínimo por defecto', () => {
    expect(cardDefaults()).toEqual({
      bgLight: 'bg-white',
      bgDark: 'dark:bg-gray-800/90',
      minH: 'min-h-[200px]',
      padding: 'p-6',
    });
  });

  it('cede fondo, relleno y alto mínimo cuando el llamador define los suyos', () => {
    expect(cardDefaults('bg-blue-50 dark:bg-blue-900 p-4 sm:p-6 min-h-[110px] sm:min-h-[140px]')).toEqual({
      bgLight: '',
      bgDark: '',
      minH: '',
      padding: '',
    });
  });

  it('conserva el fondo oscuro por defecto si solo se define el claro', () => {
    const d = cardDefaults('bg-red-50');
    expect(d.bgLight).toBe('');
    expect(d.bgDark).toBe('dark:bg-gray-800/90');
  });

  it('py-*, px-* o variantes no desactivan el relleno base', () => {
    expect(cardDefaults('py-8 text-center').padding).toBe('p-6');
    expect(cardDefaults('sm:p-4').padding).toBe('p-6');
  });

  it('no confunde clases que solo empiezan parecido', () => {
    expect(cardDefaults('border-l-4 border-blue-500').bgLight).toBe('bg-white');
    expect(cardDefaults('min-w-0').minH).toBe('min-h-[200px]');
  });
});
