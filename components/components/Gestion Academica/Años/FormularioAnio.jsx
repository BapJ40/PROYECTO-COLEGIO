import React from 'react';
// Importa componentes de Material-UI para la maquetación y el formulario.
import { Box, Button, Grid, TextField, Typography } from '@mui/material';
// Importa la Server Action que se encargará de la lógica de negocio en el servidor.
import { agregarAnio } from '@/actions/academicoActions';

/**
 * Componente de formulario para agregar o editar un Año Escolar.
 * @param {object} props - Las props del componente.
 * @param {object} [props.datosAeditar=null] - Los datos del año a editar. Si es nulo, el formulario está en modo "agregar".
 * @param {Function} props.onClose - La función para cerrar el modal que contiene este formulario.
 */
export default function FormularioAnio({ datosAeditar = null, onClose }) {
  // --- GESTIÓN DE ESTADO ---

  // `useTransition` es un hook de React para manejar transiciones de estado sin bloquear la UI.
  // Es ideal para las Server Actions. `isPending` será `true` mientras la acción del servidor se está ejecutando.
  const [isPending, startTransition] = React.useTransition();
  
  // Estado para almacenar y mostrar mensajes de respuesta (éxito o error) del servidor.
  const [mensaje, setMensaje] = React.useState({ text: '', type: 'error' });

  /**
   * Manejador que se ejecuta cuando el formulario es enviado.
   * Recibe el `FormData` del formulario automáticamente gracias a la integración de React con las actions.
   * @param {FormData} formData - Un objeto que contiene los datos de los campos del formulario.
   */
  const handleAction = (formData) => {
    // Limpia cualquier mensaje anterior.
    setMensaje({ text: '', type: 'error' });
    
    // `startTransition` envuelve la llamada asíncrona. Mientras se ejecuta, `isPending` es `true`.
    startTransition(async () => {
      // Por ahora, esta lógica solo maneja la acción de 'agregar'.
      // En el futuro, se podría añadir una condición: if (datosAeditar) { ... } else { ... }
      const resultado = await agregarAnio(formData);
      
      // Se actualiza el estado del mensaje con la respuesta de la Server Action.
      setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
      
      // Si la operación fue exitosa, se espera 1.5 segundos antes de cerrar el modal.
      // Esto le da tiempo al usuario para leer el mensaje de éxito.
      if (resultado.success) {
        setTimeout(() => onClose(), 1500);
      }
    });
  };

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    // Se usa un `Box` con `component="form"` para crear el formulario.
    // La prop `action` se vincula directamente a nuestro manejador.
    <Box component="form" action={handleAction} sx={{ p: 2 }}>
      {/* `Grid` de MUI para un layout responsivo de los campos. */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField 
            name="nivel" // El `name` es crucial para que `FormData` pueda identificar el campo.
            label="Nivel (Número)" 
            type="number" 
            required 
            fullWidth 
            // `defaultValue` se usa para poblar el campo con datos existentes si estamos en modo "editar".
            defaultValue={datosAeditar?.nivel || ''}  
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField 
            name="nombre" 
            label="Nombre del Año" 
            required 
            fullWidth 
            defaultValue={datosAeditar?.nombre || ''} 
          />
        </Grid>
      </Grid>
      
      {/* Contenedor para los botones de acción del formulario. */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 3 }}>
        {/* Muestra el mensaje de respuesta. `mr: 'auto'` lo empuja hacia la izquierda. */}
        {mensaje.text && <Typography sx={{ mr: 'auto', color: `${mensaje.type}.main` }}>{mensaje.text}</Typography>}
        
        {/* Botón para cancelar y cerrar el modal. Se deshabilita durante el envío. */}
        <Button onClick={onClose} disabled={isPending}>Cancelar</Button>
        
        {/* Botón para enviar el formulario. */}
        <Button type="submit" variant="contained" sx={{ ml: 1 }} disabled={isPending}>
          {/* El texto del botón cambia para indicar que se está guardando. */}
          {isPending ? 'Guardando...' : 'Guardar'}
        </Button>
      </Box>
    </Box>
  );
}