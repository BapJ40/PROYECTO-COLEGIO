// 'use client' indica que este es un Client Component, necesario para usar hooks como useState.
'use client';

import React from 'react';
// Importa componentes de Material-UI para la maquetación y la UI.
import { Box, Button, Typography, IconButton, TextField, MenuItem } from '@mui/material';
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
 * @param {Array} props.aniosDisponibles - Lista de años para pasar al formulario.
 * @param {Array} props.planesDeEstudio - Lista de planes de estudio para el filtrado.
 */
export default function Materias({ initialData, aniosDisponibles, planesDeEstudio }) {
  // --- GESTIÓN DE ESTADO DEL MODAL ---
  
  // Estado para controlar la visibilidad del modal (abierto/cerrado).
  const [modalOpen, setModalOpen] = React.useState(false);
  
  // Estado para guardar los datos de la materia que se está editando.
  // Si es `null`, el formulario estará en modo "Agregar".
  // Si contiene un objeto, el formulario estará en modo "Editar".
  const [materiaAEditar, setMateriaAEditar] = React.useState(null);

  // --- ¡NUEVO ESTADO PARA EL FILTRO! ---
  const [filtroAnio, setFiltroAnio] = React.useState('');

  const anioOptions = React.useMemo(() => aniosDisponibles.map(a => ({ value: a.id_anio, label: a.nombre })), [aniosDisponibles]);

  // --- ¡NUEVA LÓGICA DE FILTRADO! ---
  const materiasFiltradas = React.useMemo(() => {
    // Si no hay filtro, muestra todas las materias
    if (!filtroAnio) return initialData;

    // 1. Encontramos los IDs de las materias que pertenecen al año seleccionado en 'planesDeEstudio'
    const materiaIdsDelAnio = planesDeEstudio
      .filter(plan => plan.anio_id === filtroAnio)
      .map(plan => plan.materia_id);
    
    // 2. Filtramos la lista principal de materias para mostrar solo las que coinciden
    return initialData.filter(materia => materiaIdsDelAnio.includes(materia.id_materia));
    
  }, [initialData, filtroAnio, planesDeEstudio]);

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
  // ¡MEJORA! Al editar, necesitamos saber el nombre del año.
  const handleOpenEditModal = (materia) => {
    // Buscamos en el plan de estudios a qué año pertenece esta materia
    const plan = planesDeEstudio.find(p => p.materia_id === materia.id_materia);
    const anio = aniosDisponibles.find(a => a.id_anio === plan?.anio_id);
    
    setMateriaAEditar({
      ...materia,
      anio: anio?.nombre // Añadimos el nombre del año al objeto
    });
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

      {/* --- ¡NUEVO FILTRO! --- */}
      <TextField
        select
        label="Filtrar por Año"
        value={filtroAnio}
        onChange={(e) => setFiltroAnio(e.target.value)}
        sx={{ minWidth: 200, mb: 2 }}
      >
        <MenuItem value=""><em>Todos los Años</em></MenuItem>
        {anioOptions.map(option => (
          <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
        ))}
      </TextField>

      {/* Renderiza la tabla con los datos y la configuración de columnas. */}
      <GenericTable
        data={materiasFiltradas}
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
          // Se le pasan los años disponibles para el selector dentro del formulario.
          aniosDisponibles={aniosDisponibles}
        />
      </ModalGenerico>
    </>
  );
}