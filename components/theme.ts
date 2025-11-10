// components/theme.ts
'use client';
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light', // o 'dark'
    // ...puedes personalizar tu paleta de colores aquí
  },
});

export default theme;