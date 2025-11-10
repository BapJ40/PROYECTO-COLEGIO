import React from 'react';
import { Box, Typography, Button, Grid, IconButton } from '@mui/material';
import ModalGenerico from '../../Componente generico/ModalGenerico';
import DropdownSelector from '../../Componente generico/BotonGrado';
import GenericTextField from '../../Componente generico/TextfildGenerico';
import DeleteIcon from '@mui/icons-material/Delete';

// Opciones estáticas para el estado de la asistencia. Se define fuera del componente
// para evitar que se vuelva a crear en cada renderizado.
const statusOptions = [
    { value: 'P', label: 'Presente' },
    { value: 'A', label: 'Ausente' },
    { value: 'T', label: 'Tarde' },
    { value: 'J', label: 'Justificado' },
];

/**
 * Un modal para editar los detalles de asistencia por materia para un solo estudiante/docente en un día.
 * @param {object} props - Las props del componente.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - Función para cerrar el modal.
 * @param {object} props.fuenteDeDatos - El objeto del estudiante/docente que contiene los detalles a editar.
 * @param {Function} props.onGuardarDetalles - Callback para enviar los detalles guardados al padre.
 * @param {boolean} [props.vistaProfesor=false] - Flag para futuras adaptaciones (actualmente no se usa aquí).
 */
export default function ModalDetalleAsistencia({ open, onClose, fuenteDeDatos, onGuardarDetalles, vistaProfesor = false }) {
  // Estado local para gestionar la lista de detalles de asistencia.
  // Es una copia de los datos del padre para permitir la edición y cancelación.
  const [detalles, setDetalles] = React.useState([]);

  // Hook `useEffect` para sincronizar el estado local con las props cuando el modal se abre.
  React.useEffect(() => {
    // Esta lógica se ejecuta cada vez que 'open' o 'fuenteDeDatos' cambian.
    if (open && fuenteDeDatos && fuenteDeDatos.detalle_materias) {
      // Si el modal se abre y hay datos, se crea una copia profunda de los detalles
      // y se guarda en el estado local. `structuredClone` es ideal para esto.
      setDetalles(structuredClone(fuenteDeDatos.detalle_materias));
    } else {
      // Si el modal se cierra o no hay datos, se limpia el estado.
      setDetalles([]);
    }
  }, [open, fuenteDeDatos]);

  // Si no hay datos, no renderiza nada para evitar errores.
  if (!fuenteDeDatos) return null;

  // --- MANEJADORES DE EVENTOS PARA EL FORMULARIO DINÁMICO ---

  // Añade un nuevo objeto de detalle vacío al array de 'detalles'.
  const handleAddDetalle = () => {
    // Se crea un nuevo array usando el spread operator y se añade el nuevo elemento.
    setDetalles([...detalles, { materia_id: '', status: 'P', observacion: '' }]);
  };

  // Actualiza un campo específico de un detalle en una posición específica (index).
  const handleDetalleChange = (index, field, value) => {
    const nuevosDetalles = [...detalles]; // Crea una copia del array.
    nuevosDetalles[index][field] = value; // Modifica la copia.
    setDetalles(nuevosDetalles); // Actualiza el estado con la copia modificada.
  };

  // Elimina un detalle del array basado en su índice.
  const handleRemoveDetalle = (index) => {
    // `filter` crea un nuevo array que contiene solo los elementos que no coinciden con el índice.
    setDetalles(detalles.filter((_, i) => i !== index));
  };

  // Llama a la función del padre para guardar los cambios y luego cierra el modal.
  const handleGuardar = () => {
    onGuardarDetalles(detalles);
    onClose();
  };
  
  // Transforma la lista de materias disponibles desde `fuenteDeDatos` al formato
  // que el componente `DropdownSelector` espera (un array de { value, label }).
  const materiaOptions = (fuenteDeDatos.listaMaterias || []).map(m => ({
    value: m.id_materia, // El valor interno será el ID único de la materia.
    label: m.nombre      // La etiqueta visible para el usuario será el nombre.
  }));

  return (
    // Renderiza el componente de modal genérico, pasándole el control de visibilidad y el título.
    <ModalGenerico open={open} onClose={onClose} titulo={`Detalles de Asistencia - ${fuenteDeDatos.nombre}`}>
      <Box>
        {/* Itera sobre el array de 'detalles' en el estado para renderizar una fila de inputs por cada uno. */}
        {detalles.map((detalle, index) => (
          <Grid container spacing={2} key={index} sx={{ alignItems: 'center', mb: 2 }}>
            <Grid item xs={4}>
              <DropdownSelector
                label="Materia"
                name="materia_id"
                options={materiaOptions}
                value={detalle.materia_id} 
                onChange={(e) => handleDetalleChange(index, 'materia_id', e.target.value)}
              />
            </Grid>
            <Grid item xs={3}>
              <DropdownSelector
                label="Estado"
                name="status"
                options={statusOptions}
                value={detalle.status}
                onChange={(e) => handleDetalleChange(index, 'status', e.target.value)}
              />
            </Grid>
            <Grid item xs={4}>
              <GenericTextField
                label="Observación (Opcional)"
                name="observacion"
                value={detalle.observacion}
                onChange={(e) => handleDetalleChange(index, 'observacion', e.target.value)}
              />
            </Grid>
            <Grid item xs={1}>
              {/* Botón para eliminar esta fila específica. */}
              <IconButton onClick={() => handleRemoveDetalle(index)} color="error">
                <DeleteIcon />
              </IconButton>
            </Grid>
          </Grid>
        ))}
        {/* Botón para añadir una nueva fila de detalle. */}
        <Button onClick={handleAddDetalle} sx={{ mt: 2 }}>
          Añadir Excepción
        </Button>
      </Box>
      {/* Contenedor para los botones de acción del modal (Cancelar, Guardar). */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Button onClick={onClose} sx={{ mr: 1 }}>Cancelar</Button>
        <Button onClick={handleGuardar} variant="contained">Guardar Detalles</Button>
      </Box>
    </ModalGenerico>
  );
}