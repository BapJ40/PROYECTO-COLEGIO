// 'use client' indica que este es un Client Component, necesario para usar hooks como useState.
'use client';

// Importa useState junto con React.
import React, { useState } from 'react';
// Importa componentes de Material-UI para la maquetación y la UI.
import { Box, Button, Typography, IconButton, TextField, MenuItem } from '@mui/material';
// Importa íconos de MUI.
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import EditIcon from '@mui/icons-material/Edit';
// Importa los componentes reutilizables para la tabla y el modal.
import GenericTable from '../../Componente generico/TablaBase';
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa el componente de formulario que se mostrará dentro del modal.
import FormularioSeccion from './FormularioSeccion';

/**
 * Componente para la pestaña de gestión de Secciones Escolares.
 * Muestra una lista de secciones y permite agregarlas o editarlas.
 * @param {object} props - Las props del componente.
 * @param {Array} props.initialData - La lista inicial de secciones a mostrar.
 * @param {Array} props.aniosDisponibles - Lista de años para pasar al formulario.
 * @param {Array} props.docentesDisponibles - Lista de docentes para pasar al formulario.
 */
export default function Secciones({ initialData, aniosDisponibles, docentesDisponibles }) {
  // --- GESTIÓN DE ESTADO DEL MODAL ---
  const [modalOpen, setModalOpen] = React.useState(false);
  const [seccionAEditar, setSeccionAEditar]  = React.useState(null);

  // --- MANEJADORES DE FILTROS ---
  const [filtroAnio, setFiltroAnio] = React.useState('');
  const anioOptions = React.useMemo(() => aniosDisponibles.map(a => ({ value: a.id_anio, label: a.nombre })), [aniosDisponibles]);

  const seccionesFiltradas = React.useMemo(() => {
    if (!filtroAnio) return initialData; // Si no hay filtro, muestra todo
    return initialData.filter(seccion => seccion.anio_id === filtroAnio);
  }, [initialData, filtroAnio]);

  /**
   * Abre el modal en modo "Agregar".
   */
  const handleOpenAddModal = () => {
    setSeccionAEditar(null); // Asegura que no haya datos de edición.
    setModalOpen(true);
  };

  /**
   * Abre el modal en modo "Editar" con los datos de la sección seleccionada.
   * @param {object} seccion - Los datos de la fila de la tabla en la que se hizo clic.
   */
  const handleOpenEditModal = (seccion) => {
    setSeccionAEditar(seccion); // Guarda los datos de la sección para pasarlos al formulario.
    setModalOpen(true);
  };
  
  /**
   * Cierra el modal.
   */
  const handleCloseModal = () => {
    setModalOpen(false);
  };

  // --- DEFINICIÓN DE COLUMNAS PARA LA TABLA ---
  const columns = [
    { field: 'letra_seccion', headerName: 'Sección' },
    {
      field: 'anio', headerName: 'Año', align: 'left',
      // Componente de celda personalizado para mostrar el nombre del año relacionado.
      // El optional chaining `?.` evita errores si `anios` no existe.
      component: ({ rowData }) => rowData.anios?.nombre || 'N/A'
    },
    { field: 'periodo_escolar', headerName: 'Período Escolar' },
    {
      field: 'docente_guia', headerName: 'Docente Guía', align: 'left',
      // Componente de celda que muestra el nombre del docente guía o un texto alternativo.
      component: ({ rowData }) => rowData.docentes ? `${rowData.docentes.nombre} ${rowData.docentes.apellidos}` : 'Sin Asignar'
    },
    {
      field: 'actions', headerName: 'Acciones', align: 'center',
      // Componente de celda para el botón de editar.
      component: ({ rowData }) => (
        <IconButton onClick={() => handleOpenEditModal(rowData)}><EditIcon /></IconButton>
      )
    }
  ];

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      {/* Encabezado de la sección. */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Lista de Secciones</Typography>
        <Button startIcon={<GroupAddIcon />} variant="contained" onClick={handleOpenAddModal}>
          Agregar Nueva Sección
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

      {/* La tabla que muestra los datos. */}
      <GenericTable
        data={seccionesFiltradas}
        columns={columns}
        containerProps={{ sx: { boxShadow: 'none' } }}
      />
      
      {/* El modal, cuya visibilidad y contenido son controlados por el estado. */}
      <ModalGenerico
        open={modalOpen}
        onClose={handleCloseModal}
        titulo={seccionAEditar ? "Editar Sección" : "Agregar Nueva Sección"}
      >
        {/* El contenido del modal es el formulario. */}
        <FormularioSeccion 
          datosAeditar={seccionAEditar} 
          onClose={handleCloseModal}
          // Se le pasan las listas de años y docentes para que pueda poblar sus selectores.
          aniosDisponibles={aniosDisponibles}
          docentesDisponibles={docentesDisponibles}
        />
      </ModalGenerico>
    </>
  );
}