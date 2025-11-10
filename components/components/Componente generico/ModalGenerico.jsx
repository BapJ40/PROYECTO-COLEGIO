import React from 'react';
// Importa los componentes de Material-UI (MUI) necesarios para construir el modal.
import { Box, Modal, Typography, IconButton } from '@mui/material';
// Importa el ícono para el botón de cierre.
import CloseIcon from '@mui/icons-material/Close';

// Define un objeto de estilos base que se aplicará a todos los modales que usen este componente.
const style = {
  position: 'absolute', // Necesario para el centrado.
  top: '50%',
  left: '50%',
  // Centra el modal perfectamente en la pantalla.
  transform: 'translate(-50%, -50%)',
  // El ancho es responsivo: 90% en pantallas extra pequeñas, 80% en pequeñas, y un máximo de 750px en medianas y grandes.
  width: { xs: '90%', sm: '80%', md: 750 },
  bgcolor: 'background.paper', // Usa el color de fondo del tema.
  boxShadow: 24, // Una sombra pronunciada para que destaque.
  p: 4, // Padding interno.
  borderRadius: 1, // Bordes ligeramente redondeados.
};

/**
 * Un componente de modal genérico y reutilizable.
 * Proporciona la estructura y el estilo base, y renderiza cualquier contenido
 * que se le pase como 'children'.
 * @param {object} props - Las props del componente.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - La función que se ejecuta para cerrar el modal.
 * @param {string} props.titulo - El texto que se mostrará en el encabezado del modal.
 * @param {React.ReactNode} props.children - El contenido principal que se renderizará dentro del modal.
 * @param {object} [props.sx={}] - Un objeto de estilos opcional para anular o extender los estilos base.
 */
export default function ModalGenerico({ open, onClose, titulo, children, sx = {} }) {
  return (
    // El componente `Modal` de MUI que maneja la lógica de superposición y accesibilidad.
    <Modal
      open={open} // La visibilidad es controlada por el padre.
      onClose={onClose} // La acción de cierre es manejada por el padre.
      aria-labelledby="generic-modal-title" // Ayuda a la accesibilidad, asociando el título con el modal.
    >
      {/* 
        El `Box` interior es el panel visible del modal.
        Se combinan los estilos base (`style`) con cualquier estilo personalizado (`sx`)
        que se pase como prop. El `...sx` al final permite anular los estilos base.
      */}
      <Box sx={{ ...style, ...sx }}>
        {/* Encabezado del Modal */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          {/* Título del Modal */}
          <Typography id="generic-modal-title" variant="h5" component="h2" fontWeight="bold">
            {titulo}
          </Typography>
          {/* Botón de Cierre */}
          <IconButton onClick={onClose} aria-label="cerrar modal">
            <CloseIcon />
          </IconButton>
        </Box>

        {/* --- LA MAGIA ESTÁ AQUÍ --- */}
        {/* 
          La prop `children` es una característica especial de React.
          Renderiza cualquier elemento JSX que se haya colocado entre las etiquetas
          de apertura y cierre de este componente en el lugar donde se usa.
          Ejemplo de uso:
          <ModalGenerico open={...} onClose={...} titulo="...">
            <p>Este párrafo es el 'children'.</p>
            <MiFormulario />  // Este componente también es 'children'.
          </ModalGenerico>
        */}
        {children}

      </Box>
    </Modal>
  );
}