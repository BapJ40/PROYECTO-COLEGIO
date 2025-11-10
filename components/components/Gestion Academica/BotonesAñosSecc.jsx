import React from 'react';
// Importa los componentes de Material-UI para la maquetación y los botones.
import { Box, Button, Stack } from '@mui/material';

/**
 * Componente que renderiza los botones de navegación (pestañas) para la sección de Gestión Académica.
 * @param {object} props - Las props del componente.
 * @param {Function} props.onCambiarVista - La función callback que se llama para notificar al padre de un cambio de vista.
 * @param {string} props.vistaActiva - El nombre de la vista que está actualmente activa (ej: 'años', 'secciones').
 */
export default function BotonesAñosSecc({ onCambiarVista, vistaActiva }) {
  return (
    <Box>
        {/* El componente `Stack` organiza los botones en una fila horizontal (`direction="row"`). */}
        <Stack aria-label="outlined primary button group" direction="row" sx={{ width: "fit-content" }}>
          
          {/* --- Botón para la vista "Años" --- */}
          <Button  
            // --- Lógica de Estilo Condicional ---
            // Si la `vistaActiva` es 'años', el botón se muestra con el estilo 'contained' (relleno).
            // Si no, se muestra con 'outlined' (solo borde).
            variant={vistaActiva === 'años' ? 'contained' : 'outlined'}
            size="small" 
            sx={{ fontSize: '15px', py: 1, mr: 0.5 }} 
            // Al hacer clic, se llama a la función del padre pasándole 'años' para cambiar la vista.
            onClick={() => onCambiarVista('años')}
          >
            Años
          </Button>

          {/* --- Botón para la vista "Secciones" --- */}
          <Button 
            // La misma lógica condicional se aplica aquí.
            variant={vistaActiva === 'secciones' ? 'contained' : 'outlined'}
            size="small" 
            sx={{ fontSize: '15px', py: 1, mx: 0.5 }}
            onClick={() => onCambiarVista('secciones')}
          >
            Secciones
          </Button>

          {/* --- Botón para la vista "Materias" --- */}
          <Button 
            variant={vistaActiva === 'materias' ? 'contained' : 'outlined'}
            size="small" 
            sx={{ fontSize: '15px', py: 1, mx: 0.5 }}
            onClick={() => onCambiarVista('materias')}
          >
            Materias
          </Button>

          {/* --- Botón para la vista "Asignaturas" (Asignaciones) --- */}
          <Button
            variant={vistaActiva === 'asignaturas' ? 'contained' : 'outlined'}
            size="small" 
            sx={{ fontSize: '15px', py: 1, ml: 0.5 }}
            onClick={() => onCambiarVista('asignaturas')}
          >
            Asignaciones
          </Button>

        </Stack >
      </Box>
  )
}