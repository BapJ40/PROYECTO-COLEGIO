import React from 'react';
// Importa componentes de Material-UI para la estructura y presentación de la información.
import { Box, Typography, List, ListItem, ListItemText, Divider } from '@mui/material';
// Importa el componente de modal genérico que proporciona la estructura base del modal.
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa la función `format` de `date-fns` para formatear fechas.
import { format } from 'date-fns';
// Importa el locale en español para que `date-fns` formatee en el idioma correcto.
import { es } from 'date-fns/locale';

/**
 * Un modal de solo lectura para mostrar los detalles completos de la asistencia de un día.
 * @param {object} props - Las props del componente.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - Función para cerrar el modal.
 * @param {object} props.detalle - El objeto que contiene toda la información del día a mostrar.
 */
export default function ModalVerDetallesDia({ open, onClose, detalle, vistaProfesor = false }) {
  // "Guard Clause": Si la prop `detalle` es nula o indefinida, no se renderiza nada
  // para prevenir errores en el resto del componente.
  if (!detalle) return null;

  // Se formatea la fecha del detalle para mostrarla en un formato largo y legible (ej: "Lunes, 01 de Enero de 2024").
  const fechaFormateada = format(new Date(detalle.fecha), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: es });

  // Se extrae el array de detalles de asistencia por materia.
  // Se accede de forma segura usando el "optional chaining" (`?.`) por si `asistenciaDia` no existe.
  // Si `asistencias_detalles` es nulo o indefinido, se usa un array vacío `[]` como valor por defecto.
  const detallesDeAsistencia = detalle.asistenciaDia?.asistencias_detalles || [];
  const nombrePersona = detalle.nombrePersona || '';
  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    // Se utiliza el componente `ModalGenerico` para la estructura del modal.
    // El título se construye dinámicamente con el nombre del estudiante.
    <ModalGenerico open={open} onClose={onClose} titulo={"Detalles del Día" + (nombrePersona ? ` - ${nombrePersona}` : '')}>
      <Box>
        {/* Título con la fecha formateada. */}
        <Typography variant="h6" gutterBottom>{fechaFormateada}</Typography>
        
        {/* Información de la asistencia general para ese día. */}
        <Typography variant="body1">
          <strong>Estado General:</strong> {detalle.asistenciaDia.status}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          <strong>Observación General:</strong> {detalle.asistenciaDia.observacion || 'Ninguna.'}
        </Typography>

        {/* --- SECCIÓN DE EXCEPCIONES POR MATERIA (SOLO PARA VISTA ESTUDIANTIL) --- */}
        { !vistaProfesor && (
          <>
            {/* Separador visual para dividir las secciones de información. */}
            <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>Excepciones por Materia</Typography>

            {/* --- RENDERIZADO CONDICIONAL DE LA LISTA DE EXCEPCIONES --- */}
            {/* Se utiliza un operador ternario para mostrar la lista o un mensaje alternativo. */}
            {detallesDeAsistencia.length > 0 ? (
              // Si hay excepciones, se renderiza una lista.
              <List>
                {/* Se itera sobre el array `detallesDeAsistencia` para crear un `ListItem` por cada una. */}
                {detallesDeAsistencia.map((item, index) => (
                  <ListItem key={index} disableGutters>
                    <ListItemText
                      // `primary` muestra el texto principal del item (nombre y código de la materia).
                      primary={<strong>{item.materias?.nombre} - {item.materia_id}</strong>}
                      // `secondary` muestra información adicional debajo del texto principal.
                      secondary={
                        <>
                          <Typography component="span" variant="body2">Estado: {item.status}</Typography>
                          <br />
                          <Typography component="span" variant="body2">Observación: {item.observacion || 'Ninguna.'}</Typography>
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              // Si no hay excepciones, se muestra un mensaje informativo.
              <Typography color="text.secondary">No se registraron excepciones para este día.</Typography>
            )}
          </>
            )}
      </Box>
    </ModalGenerico>
  );
}