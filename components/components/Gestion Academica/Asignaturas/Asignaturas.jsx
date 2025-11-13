// 'use client' indica que este es un Client Component, necesario para usar hooks como useState y useTransition.
'use client';

import React from 'react';
// Importa componentes de Material-UI para la maquetación y la UI.
import { Box, Button, Typography, IconButton, Paper, Accordion, AccordionSummary, AccordionDetails, List, ListItem, ListItemText, Chip } from '@mui/material';
// Importa íconos de MUI.
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import DeleteIcon from '@mui/icons-material/Delete';
// Importa componentes reutilizables.
import GenericTable from '../../Componente generico/TablaBase';
import ModalAsignarCarga from './ModalAsignarCarga';
// Importa la Server Action para eliminar una asignación.
import { removerCarga } from '@/actions/academicoActions';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

/**
 * Componente para la pestaña de gestión de la Carga Académica.
 * Muestra una lista de asignaciones y permite crear o eliminar.
 * @param {object} props - Las props del componente.
 * @param {Array} props.initialData - La lista inicial de asignaciones de carga académica.
 * @param {Array} props.aniosDisponibles - Lista de años para el modal.
 * @param {Array} props.seccionesDisponibles - Lista de secciones para el modal.
 * @param {Array} props.materiasDisponibles - Lista de materias para el modal.
 * @param {Array} props.docentesDisponibles - Lista de docentes para el modal.
 */
export default function Asignaturas({ 
  initialData,
  aniosDisponibles, 
  seccionesDisponibles, 
  materiasDisponibles, 
  docentesDisponibles 
}) {
  // --- GESTIÓN DE ESTADO ---
  
  // Estado para controlar la visibilidad del modal de creación.
  const [modalOpen, setModalOpen] = React.useState(false);
  
  // Hook `useTransition` para manejar el estado de carga al eliminar.
  const [isPending, startTransition] = React.useTransition();

  const asignacionesPorDocente = React.useMemo(() => {
    return (initialData || []).reduce((acc, asignacion) => {
      const docenteId = asignacion.docente_id;
      if (!acc[docenteId]) {
        // Si es la primera vez que vemos a este docente, creamos su entrada
        acc[docenteId] = {
          docente: asignacion.docentes,
          asignaciones: [],
        };
      }
      acc[docenteId].asignaciones.push(asignacion);
      return acc;
    }, {});
  }, [initialData]);


  /**
   * Manejador para la acción de borrar una asignación.
   * @param {number} id - El ID de la asignación a eliminar.
   */
  const handleBorrar = (id) => {
    // Muestra una ventana de confirmación nativa del navegador.
    if (window.confirm("¿Estás seguro de que quieres eliminar esta asignación?")) {
      // Si el usuario confirma, se ejecuta la Server Action dentro de una transición.
      startTransition(async () => {
        await removerCarga(id);
        // Next.js revalidará la ruta y la tabla se actualizará automáticamente.
      });
    }
  };

  // --- DEFINICIÓN DE COLUMNAS PARA LA TABLA ---
  const columns = [
    { 
      field: 'docente', headerName: 'Docente', align: 'left', flex: 1,
      // Se usa un componente de celda para acceder a los datos anidados del docente y formatear el nombre completo.
      component: ({ rowData }) => `${rowData.docentes.nombre} ${rowData.docentes.apellidos}`
    },
    { 
      field: 'materia', headerName: 'Materia', align: 'left', flex: 1,
      // Accede al nombre de la materia a través de la relación.
      component: ({ rowData }) => rowData.materias.nombre
    },
    { 
      field: 'seccion', headerName: 'Sección', align: 'left',
      // Accede a datos a través de múltiples niveles de relaciones para mostrar el año y la sección.
      component: ({ rowData }) => `${rowData.secciones.anios.nombre} - ${rowData.secciones.letra_seccion}`
    },
    { 
      field: 'periodo', headerName: 'Período',
      // Accede al período escolar a través de la relación con la sección.
      component: ({ rowData }) => rowData.secciones.periodo_escolar
    },
    {
      field: 'actions', headerName: 'Acciones', align: 'center',
      // Componente de celda para el botón de eliminar.
      component: ({ rowData }) => (
        <IconButton 
          onClick={() => handleBorrar(rowData.id)} 
          color="error" 
          // El botón se deshabilita mientras la operación de borrado está en curso.
          disabled={isPending}
        >
          <DeleteIcon />
        </IconButton>
      )
    }
  ];

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Carga Académica de Docentes</Typography>
        <Button startIcon={<GroupAddIcon />} variant="contained" onClick={() => setModalOpen(true)}>
          Crear Nueva Asignación
        </Button>
      </Box>

      {/* --- NUEVA VISTA DE ACORDEÓN --- */}
      <Box>
        {Object.values(asignacionesPorDocente).map(({ docente, asignaciones }) => (
          <Accordion key={docente.id}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ fontWeight: 500 }}>{`${docente.nombre} ${docente.apellidos}`}</Typography>
              <Chip label={`${asignaciones.length} asignacion(es)`} size="small" sx={{ ml: 2 }} />
            </AccordionSummary>
            <AccordionDetails>
              <List dense>
                {asignaciones.map(asig => (
                  <ListItem 
                    key={asig.id}
                    secondaryAction={
                      <IconButton edge="end" color="error" onClick={() => handleBorrar(asig.id)} disabled={isPending}>
                        <DeleteIcon />
                      </IconButton>
                    }
                  >
                    <ListItemText
                      primary={<strong>{asig.materias.nombre}</strong>}
                      secondary={`${asig.secciones.anios.nombre} - Sección ${asig.secciones.letra_seccion} (${asig.secciones.periodo_escolar})`}
                    />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
      
      {/* El modal de asignación ahora se abre sin un docente pre-seleccionado */}
      <ModalAsignarCarga
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        aniosDisponibles={aniosDisponibles}
        seccionesDisponibles={seccionesDisponibles}
        materiasDisponibles={materiasDisponibles}
        docentesDisponibles={docentesDisponibles}
      />
    </>
  );
}