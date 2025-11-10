// 'use client' indica que este es un Client Component, necesario para usar hooks como useState.
'use client';

import React from 'react';
// Importa componentes de Material-UI para la maquetación y la UI.
import { Box, Button, Typography, IconButton } from '@mui/material';
// Importa íconos de MUI.
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import EditIcon from '@mui/icons-material/Edit';
// Importa los componentes reutilizables para la tabla y el modal.
import GenericTable from '../../Componente generico/TablaBase';
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa el componente de formulario que contendrá los campos para crear/editar una materia.
import FormularioMateria from './FormularioMateria';

/**
 * Componente para la pestaña de gestión de Materias.
 * Muestra una lista de materias y permite agregarlas o editarlas a través de un modal.
 * @param {object} props - Las props del componente.
 * @param {Array} props.initialData - La lista inicial de materias a mostrar en la tabla.
 */
export default function Materias({ initialData }) {
  // --- GESTIÓN DE ESTADO DEL MODAL ---
  
  // Estado para controlar la visibilidad del modal (abierto/cerrado).
  const [modalOpen, setModalOpen] = React.useState(false);
  
  // Estado para guardar los datos de la materia que se está editando.
  // Si es `null`, el formulario estará en modo "Agregar".
  // Si contiene un objeto, el formulario estará en modo "Editar".
  const [materiaAEditar, setMateriaAEditar] = React.useState(null);

  /**
   * Manejador para abrir el modal en modo "Agregar".
   */
  const handleOpenAddModal = () => {
    // Se asegura de que no haya datos de edición, poniendo el estado en null.
    setMateriaAEditar(null);
    // Abre el modal.
    setModalOpen(true);
  };

  /**
   * Manejador para abrir el modal en modo "Editar".
   * @param {object} materia - El objeto de la materia de la fila seleccionada.
   */
  const handleOpenEditModal = (materia) => {
    // Guarda los datos de la materia seleccionada en el estado.
    setMateriaAEditar(materia);
    // Abre el modal.
    setModalOpen(true);
  };
  
  /**
   * Manejador para cerrar el modal.
   */
  const handleCloseModal = () => {
    setModalOpen(false);
  };

  // --- DEFINICIÓN DE COLUMNAS PARA LA TABLA ---
  const columns = [
    { field: 'id_materia', headerName: 'Código', width: 150 },
    { field: 'nombre', headerName: 'Nombre', align: 'left', flex: 1 }, // `flex: 1` hace que esta columna ocupe el espacio sobrante.
    { field: 'nombre_corto', headerName: 'Nombre Corto', width: 150 },
    { field: 'area_conocimiento', headerName: 'Área', align: 'left' },
    {
      field: 'actions', headerName: 'Acciones', align: 'center',
      // Se utiliza un componente de celda personalizado para renderizar el botón de editar.
      component: ({ rowData }) => (
        // Al hacer clic, se llama a `handleOpenEditModal` pasándole los datos completos de esa fila.
        <IconButton onClick={() => handleOpenEditModal(rowData)}><EditIcon /></IconButton>
      )
    }
  ];

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      {/* Encabezado de la sección con título y botón de "Agregar". */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Lista de Materias</Typography>
        <Button startIcon={<GroupAddIcon />} variant="contained" onClick={handleOpenAddModal}>
          Agregar Nueva Materia
        </Button>
      </Box>

      {/* Renderiza la tabla con los datos y la configuración de columnas. */}
      <GenericTable
        data={initialData}
        columns={columns}
        containerProps={{ sx: { boxShadow: 'none' } }}
      />
      
      {/* El modal genérico, cuya visibilidad y título son controlados por el estado. */}
      <ModalGenerico
        open={modalOpen}
        onClose={handleCloseModal}
        // El título cambia dinámicamente según si `materiaAEditar` tiene datos o es null.
        titulo={materiaAEditar ? "Editar Materia" : "Agregar Nueva Materia"}
      >
        {/* El contenido del modal es el formulario. */}
        <FormularioMateria 
          // Se le pasan los datos a editar (o null si es para agregar).
          datosAeditar={materiaAEditar} 
          // Se le pasa la función para que el formulario pueda cerrar el modal.
          onClose={handleCloseModal}
        />
      </ModalGenerico>
    </>
  );
}