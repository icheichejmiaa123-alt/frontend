import { useState } from 'react';

export function useTheme() {
  // Always return 'dark' since the user wants it globally for all pages
  return { theme: 'dark', toggleTheme: () => {} };
}
