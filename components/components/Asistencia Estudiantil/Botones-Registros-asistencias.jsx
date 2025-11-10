import React from 'react';
// Importa componentes de Material-UI para la maquetación y los botones.
import { Box, Button, Stack } from '@mui/material';
// Importa los íconos que se usarán en los botones.
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EventIcon from '@mui/icons-material/Event';
import PersonIcon from '@mui/icons-material/Person';
import DescriptionIcon from '@mui/icons-material/Description';

/**
 * Componente que renderiza los botones de navegación (pestañas) para cambiar entre las vistas de asistencia.
 * @param {object} props - Las props del componente.
 * @param {Function} props.onCambiarVista - La función callback que se llama cuando se hace clic en un botón.
 * @param {string} props.vistaActiva - El nombre de la vista actualmente activa (ej: 'diario', 'mensual').
 */
export default function BotonesRegistrosAsistencias({ onCambiarVista, vistaActiva }) {
  return (
    // Se usa un fragmento de React para no añadir un div innecesario.
    <>
      <Box>
        {/* El componente `Stack` de MUI es ideal para organizar elementos en una fila o columna. */}
        {/* `direction="row"` los alinea horizontalmente. */}
        {/* `width: "fit-content"` asegura que el contenedor solo ocupe el espacio de los botones. */}
        <Stack aria-label="outlined primary button group" direction="row" sx={{ width: "fit-content" }}>
          
          {/* --- Botón de Registro Diario --- */}
          <Button 
            startIcon={<EventIcon />} // Ícono que aparece al inicio del botón.
            // --- Lógica de Estilo Condicional ---
            // Si `vistaActiva` es igual a 'diario', el botón se muestra con el estilo 'contained' (relleno y con sombra).
            // De lo contrario, se muestra con el estilo 'outlined' (solo con un borde).
            variant={vistaActiva === 'diario' ? 'contained' : 'outlined'}
            size="small" 
            sx={{ fontSize: '15px', py: 1, mr: 0.5 }} 
            // Al hacer clic, se llama a la función del padre pasándole 'diario' para cambiar la vista.
            onClick={() => onCambiarVista('diario')}
          >
            Registro Diario
          </Button>

          {/* --- Botón de Registro Mensual --- */}
          <Button 
            startIcon={<CalendarMonthIcon />} 
            // La misma lógica de estilo condicional se aplica aquí para la vista 'mensual'.
            variant={vistaActiva === 'mensual' ? 'contained' : 'outlined'}
            size="small" 
            sx={{ fontSize: '15px', py: 1, mx: 0.5 }}
            onClick={() => onCambiarVista('mensual')}
          >
            Registro Mensual
          </Button>

          {/* 
            Este botón está comentado en tu código original. 
            Si se descomenta, funcionaría de la misma manera que los otros,
            activando la vista 'historial'.
          */}
          {/* <Button 
            startIcon={<PersonIcon />} 
            variant={vistaActiva === 'historial' ? 'contained' : 'outlined'}
            size="small" 
            sx={{ fontSize: '15px', py: 1, mx: 0.5 }}
            onClick={() => onCambiarVista('historial')}
          >
            Consultar Asistencia
          </Button> */}

          {/* --- Botón de Reportes --- */}
          <Button 
            startIcon={<DescriptionIcon />} 
            // Lógica de estilo condicional para la vista 'reportes'.
            variant={vistaActiva === 'reportes' ? 'contained' : 'outlined'}
            size="small" 
            sx={{ fontSize: '15px', py: 1, ml: 0.5 }}
            onClick={() => onCambiarVista('reportes')}
          >
            Consultar / Reportes
          </Button>

        </Stack >
      </Box>
    </>
  );
}