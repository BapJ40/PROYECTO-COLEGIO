import React from 'react';
// Importa los componentes de Material-UI (MUI) necesarios para la interfaz.
import { Box, Tooltip, Badge } from '@mui/material';

/**
 * Función de ayuda que devuelve un código de color hexadecimal basado en un estado de asistencia.
 * @param {string} status - El estado de la asistencia ('P', 'A', 'T', 'J').
 * @returns {string} El color correspondiente.
 */
const getAsistenciaColor = (status) => {
  // `switch` es una forma eficiente y legible de manejar múltiples condiciones.
  switch (status) {
    case 'P': return '#4CAF50'; // Verde para Presente
    case 'J': return '#2196F3'; // Azul para Justificado
    case 'A': return '#F44336'; // Rojo para Ausente
    case 'T': return '#FFC107'; // Naranja para Tarde
    default: return '#E0E0E0';  // Gris para cualquier otro caso o si no hay estado.
  }
};

/**
 * Componente que renderiza una celda de asistencia visual, coloreada y editable.
 * @param {object} props - Las props del componente.
 * @param {object} props.asistencia - El objeto de datos de asistencia para esta celda.
 * @param {Function} props.onClick - La función que se ejecuta cuando se hace clic en la celda.
 */
export default function CeldaAsistenciaEditable({ asistencia, onClick }) {
  // "Guard Clause": Si no se pasan datos de asistencia, el componente no renderiza nada
  // para evitar errores de `asistencia is null/undefined`.
  if (!asistencia) return null;

  // Se calcula una variable booleana para saber si existen detalles por materia.
  // El "optional chaining" (`?.`) evita errores si `asistencias_detalles` no existe.
  const tieneDetalles = asistencia.asistencias_detalles && asistencia.asistencias_detalles.length > 0;

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    // `Tooltip` de MUI envuelve el componente para mostrar un texto de ayuda al pasar el cursor.
    // El título del tooltip es dinámico: muestra la observación si existe, un mensaje sobre los detalles, o un texto por defecto.
    <Tooltip title={asistencia.observacion || (tieneDetalles ? "Tiene detalles" : "Sin incidencias")} arrow>
      
      {/* El `Box` es el elemento visual principal de la celda. */}
      <Box 
        // Al hacer clic en el Box, se invoca la función `onClick` pasada desde el componente padre.
        onClick={onClick}
        sx={{
          // El color de fondo se determina dinámicamente llamando a la función de ayuda.
          bgcolor: getAsistenciaColor(asistencia.status),
          width: '30px',      // Ancho fijo para la barra de color.
          height: '60%',      // Altura relativa al contenedor de la celda.
          margin: 'auto',     // Centra la barra horizontalmente dentro de la celda.
          borderRadius: '2px',
          cursor: 'pointer',  // El cursor cambia a una mano para indicar que es clickable.
          position: 'relative', // Esencial para posicionar el `Badge` hijo de forma absoluta.
        }}
      >
        {/* --- Renderizado Condicional del Indicador de Detalles --- */}
        {/* El componente `Badge` solo se renderiza si `tieneDetalles` es verdadero. */}
        {tieneDetalles && (
          // `Badge` de MUI se usa aquí como un simple punto (variante "dot").
          <Badge 
            variant="dot" 
            color="error" // Color del punto (rojo).
            // Se posiciona de forma absoluta en la esquina superior derecha del `Box` padre.
            sx={{ position: 'absolute', top: 5, right: 5 }} 
          />
        )}
      </Box>
    </Tooltip>
  );
}