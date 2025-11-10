import React from 'react';
// Importa componentes de Material-UI para la maquetación y la UI.
import { Box, Button, Typography } from '@mui/material';
// Importa el ícono para el botón de agregar.
import GroupAddIcon from '@mui/icons-material/GroupAdd';
// Importa los componentes reutilizables para la tabla y el modal.
import GenericTable from '../../Componente generico/TablaBase';
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa el componente de formulario que contendrá los campos para crear/editar un año.
import FormularioAnio from './FormularioAnio';

/**
 * Componente para la pestaña de gestión de Años Escolares.
 * Muestra una lista de años y permite agregar nuevos a través de un modal.
 * @param {object} props - Las props del componente.
 * @param {Array} props.initialData - La lista inicial de años a mostrar en la tabla.
 */
export default function Años({ initialData }) {
  // --- GESTIÓN DE ESTADO DEL MODAL ---
  
  // Estado para controlar la visibilidad del modal (abierto/cerrado).
  const [modalOpen, setModalOpen] = React.useState(false);
  
  // Estado para guardar los datos del año que se está editando.
  // Si es `null`, significa que estamos en modo "Agregar".
  // Si contiene un objeto, estamos en modo "Editar".
  const [anioAEditar, setAnioAEditar] = React.useState(null);

  /**
   * Manejador para abrir el modal en modo "Agregar".
   */
  const handleOpenAddModal = () => {
    // Se asegura de que no haya datos de edición previos.
    setAnioAEditar(null);
    // Abre el modal.
    setModalOpen(true);
  };
  
  /**
   * Manejador para cerrar el modal.
   */
  const handleCloseModal = () => {
    setModalOpen(false);
  };

  // Define la configuración de las columnas para la GenericTable.
  const columns = [
    { field: 'nivel', headerName: 'Nivel' },
    { field: 'nombre', headerName: 'Nombre del Año', align: 'left' },
    // En el futuro, aquí se podría añadir una columna de "Acciones"
    // con botones que llamen a una función `handleOpenEditModal(row)`.
  ];

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    // Se usa un fragmento de React para no añadir un div extra innecesario.
    <>
      {/* Encabezado de la sección con título y botón de acción. */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Lista de Años Escolares</Typography>
        <Button startIcon={<GroupAddIcon />} variant="contained" onClick={handleOpenAddModal}>
          Agregar Nuevo Año
        </Button>
      </Box>

      {/* Renderiza la tabla con los datos iniciales y la configuración de columnas. */}
      <GenericTable
        data={initialData}
        columns={columns}
        // Se le quita la sombra por defecto para un look más integrado.
        containerProps={{ sx: { boxShadow: 'none' } }}
      />
      
      {/* 
        Renderiza el modal genérico.
        Este componente está siempre en el DOM, pero su visibilidad es controlada por la prop `open`.
      */}
      <ModalGenerico
        open={modalOpen}
        onClose={handleCloseModal}
        // El título del modal cambia dinámicamente dependiendo de si estamos editando o agregando.
        titulo={anioAEditar ? "Editar Año" : "Agregar Nuevo Año"}
      >
        {/* 
          El contenido (children) del modal es el componente de formulario.
          Se le pasan los datos a editar (si existen) y la función para cerrar el modal.
        */}
        <FormularioAnio datosAeditar={anioAEditar} onClose={handleCloseModal} />
      </ModalGenerico>
    </>
  );
}