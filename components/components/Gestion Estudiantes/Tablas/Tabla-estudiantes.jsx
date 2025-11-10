import React from 'react';
import Paper from '@mui/material/Paper';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditNoteIcon from '@mui/icons-material/EditNote';
import DeleteIcon from '@mui/icons-material/Delete';
import GenericTable from '../../Componente generico/TablaBase';

const TablaEstudiantes = ( { estudiantes, onAction} ) => {
  
  const columns = [
    { field: 'cedula', headerName: 'Cédula' },
    { field: 'nombreCompleto', headerName: 'Nombre Completo', align: 'left',
      component: ({ rowData }) => `${rowData.nombre} ${rowData.apellidos}`
     },
    { field: 'año', headerName: 'Año/Sección', align: 'left',
      component: ({ rowData }) => `${rowData.secciones.anios.nombre} - "${rowData.secciones.letra_seccion}"`
    },
    { field: 'estado', headerName: 'Estado', align: 'left' }
  ];

  const actions = [
    { name: 'view', icon: <VisibilityIcon />, color: 'info' },
    { name: 'edit', icon: <EditNoteIcon />, color: 'warning' },
    { name: 'delete', icon: <DeleteIcon />, color: 'error' }
  ];

  return (
    <>
      <GenericTable
        data={estudiantes}
        columns={columns}
        actions={actions}
        onActionClick={onAction}
        containerProps={{
          component: Paper,
          sx: {
            minWidth: 650,
            boxShadow: 3,
            
          }
        }}
      />
    </>
  );
};

export default TablaEstudiantes;