import React from 'react';
// Importa componentes de Material-UI para la maquetación y el formulario.
import { Box, Button, TextField, Typography, MenuItem } from '@mui/material';
// Importa las tres Server Actions que este formulario puede invocar.
import { agregarMateria, actualizarMateria, borrarMateria } from '@/actions/academicoActions';
// Importa el ícono para el botón de eliminar.
import DeleteIcon from '@mui/icons-material/Delete';

/**
 * Un componente auxiliar simple para estandarizar las filas del formulario usando flexbox.
 */
const FormRow = ({ children }) => (
  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>{children}</Box>
);

/**
 * Componente de formulario para Crear, Actualizar y Eliminar una Materia.
 * @param {object} props - Las props del componente.
 * @param {object} [props.datosAeditar=null] - Los datos de la materia a editar. Determina el modo del formulario.
 * @param {Function} props.onClose - La función para cerrar el modal que contiene este formulario.
 */
export default function FormularioMateria({ datosAeditar = null, onClose, aniosDisponibles }) {
  // --- GESTIÓN DE ESTADO Y REFERENCIAS ---
  const [isPending, startTransition] = React.useTransition();
  const [mensaje, setMensaje] = React.useState({ text: '', type: 'error' });
  
  const anioOptions = React.useMemo(() => 
    (aniosDisponibles || []).map(a => ({ value: a.id_anio, label: a.nombre })), 
    [aniosDisponibles]
  );
  
  // `useRef` para obtener una referencia al elemento del formulario en el DOM.
  const formRef = React.useRef(null);
  
  // Una variable booleana para simplificar las comprobaciones de si estamos en modo edición.
  const esEdicion = !!datosAeditar;

  // Este `useEffect` se ejecuta cada vez que el modo del formulario cambia (cuando `datosAeditar` cambia).
  React.useEffect(() => {
    // Resetea los campos del formulario a sus `defaultValue`.
    formRef.current?.reset();
    // Limpia cualquier mensaje de estado anterior.
    setMensaje({ text: '', type: 'error' });
  }, [datosAeditar]);

  /**
   * Manejador para las acciones de "Guardar" (Crear o Actualizar).
   * @param {FormData} formData - Los datos del formulario.
   */
  const handleAction = (formData) => {
    setMensaje({ text: '', type: 'error' });
    startTransition(async () => {
      // Se selecciona la Server Action a ejecutar dinámicamente.
      // Si es edición, se usa `actualizarMateria` y se le "ata" (`bind`) el ID de la materia como primer argumento.
      // Si no, se usa `agregarMateria`.
      const action = esEdicion ? actualizarMateria.bind(null, datosAeditar.id_materia) : agregarMateria;
      const resultado = await action(formData);
      
      setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
      if (resultado.success) {
        setTimeout(() => onClose(), 1500);
      }
    });
  };

  /**
   * Manejador para la acción de "Borrar".
   */
  const handleBorrar = () => {
    if (!esEdicion) return; // Salvaguarda para evitar borrar si no estamos editando.
    if (window.confirm(`¿Seguro que quieres eliminar la materia "${datosAeditar.nombre}"?`)) {
      startTransition(async () => {
        const resultado = await borrarMateria(datosAeditar.id_materia);
        setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
        if (resultado.success) {
          setTimeout(() => onClose(), 1500);
        }
      });
    }
  };

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <Box component="form" action={handleAction} ref={formRef} sx={{ p: 2, minWidth: { sm: '600px' } }}>
      
      {/* Fila 1: Código, Nombre Completo */}
      <FormRow>
        <TextField 
          name="id_materia" 
          label="Código de Materia *" 
          sx={{ flex: 1 }} // `flex: 1` le dice que ocupe 1 parte del espacio disponible en la fila.
          defaultValue={datosAeditar?.id_materia || ''}
          disabled={esEdicion} // El código no se puede editar una vez creado.
        />
        <TextField 
          name="nombre" 
          label="Nombre Completo de la Materia *"
          sx={{ flex: 2 }} // `flex: 2` le dice que ocupe 2 partes, haciéndolo el doble de ancho que el anterior.
          defaultValue={datosAeditar?.nombre || ''} 
        />
      </FormRow>
      
      {/* Fila 2: Nombre Corto, Área de Conocimiento */}
      <FormRow>
        <TextField 
          name="nombre_corto" 
          label="Nombre Corto (Opcional)" 
          fullWidth
          defaultValue={datosAeditar?.nombre_corto || ''} 
        />

         {/* --- ¡NUEVO SELECTOR DE AÑO! --- */}
        {/* Solo se muestra al AGREGAR, ya que no permitiremos cambiar el año al editar (es más complejo) */}
        {!esEdicion && (
          <TextField
            name="anio_id"
            label="Año al que Pertenece *"
            select
            required
            fullWidth
            defaultValue=""
          >
            {anioOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        )}

        {/* Si estamos editando, mostramos el año como texto simple (no editable) */}
        {esEdicion && (
          <TextField
            label="Año al que Pertenece"
            fullWidth
            value={datosAeditar?.anio || 'No asignado'} // Necesitaremos pasar este dato
            disabled 
          />
        )}

        
      </FormRow>
      
      {/* Fila 3: Descripción */}
      <FormRow>
        <TextField 
          name="area_conocimiento" 
          label="Área de Conocimiento (Opcional)" 
          fullWidth
          defaultValue={datosAeditar?.area_conocimiento || ''} 
        />
        <TextField 
          name="descripcion" 
          label="Descripción (Opcional)" 
          fullWidth 
          multiline // Permite múltiples líneas de texto.
          rows={3}
          defaultValue={datosAeditar?.descripcion || ''} 
        />
      </FormRow>
      
      {/* --- SECCIÓN DE BOTONES --- */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
        {/* El botón de eliminar solo se renderiza si estamos en modo edición. */}
        {esEdicion ? (
          <Button color="error" startIcon={<DeleteIcon />} onClick={handleBorrar} disabled={isPending}>
            Eliminar
          </Button>
        ) : (
          <div /> // Se usa un div vacío para mantener los botones de la derecha alineados correctamente.
        )}
        {/* Contenedor para los botones de la derecha (mensaje, cancelar, guardar). */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {mensaje.text && <Typography sx={{ color: `${mensaje.type}.main` }}>{mensaje.text}</Typography>}
          <Button onClick={onClose} disabled={isPending}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={isPending}>
            {isPending ? 'Guardando...' : 'Guardar'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}