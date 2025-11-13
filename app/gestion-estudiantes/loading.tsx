// app/gestion-estudiantes/loading.tsx

import { Box, CircularProgress, Typography } from '@mui/material';

export default function Loading() {
  // Puedes personalizar este componente como quieras.
  // Un 'CircularProgress' de MUI es una opción clásica y elegante.
  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '80vh', // Ocupa casi toda la altura de la pantalla
      }}
    >
      <CircularProgress />
      <Typography sx={{ mt: 2, color: 'text.secondary' }}>
        Cargando datos de estudiantes...
      </Typography>
    </Box>
  );
}