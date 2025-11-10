'use client';

import React from 'react';
// Importa componentes de Material-UI.
import Button from '@mui/material/Button';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { Autocomplete, TextField } from '@mui/material';
// Importa íconos.
import PublishIcon from '@mui/icons-material/Publish';
import FileUploadIcon from '@mui/icons-material/FileUpload';
// Importa todos los componentes hijos que orquesta.
import TablaDoncentes from './Tablas/TablaDoncentes';
import ModalVerPersona from '../Gestion Estudiantes/Modales/ModalVerPersona';
import ModalGenerico from '../Componente generico/ModalGenerico';
import FormularioDocente from './Modales/FormularioDocente';
import ModalAsignarCarga from './Modales/ModalAsignarCarga';
import ModalImportarDocentes from './Modales/ModalImportarDocentes';
// Importa la función de utilidad para exportar a Excel.
import { exportToExcel } from '@/lib/exportUtils';
// Importa la función de `date-fns` para formatear fechas.
import { format } from 'date-fns';


/**
 * Componente principal y controlador para la página de Gestión de Docentes.
 */
const GestionDocentes = ({ datosIniciales, aniosDisponibles, seccionesDisponibles, materiasDisponibles }) => {
  // --- GESTIÓN DE ESTADO ---
  const [modalOpen, setModalOpen] = React.useState(false); // Visibilidad de los modales principales (add/edit/view)
  const [docenteSeleccionado, setDocenteSeleccionado] = React.useState(null); // Docente activo para los modales
  const [modoModal, setModoModal] = React.useState('add'); // Modo del modal principal ('add', 'edit', 'view')
  
  // --- ¡LÍNEA RESTAURADA! ---
  const [busqueda, setBusqueda] = React.useState(''); // Estado para la búsqueda (aunque ahora se usa textoBusqueda, se mantiene por si se reutiliza)
  
  const [modalImportarOpen, setModalImportarOpen] = React.useState(false); // Visibilidad del modal de importación
  const [modalAsignarOpen, setModalAsignarOpen] = React.useState(false); // Visibilidad del modal de asignar carga

  // Estado para la barra de búsqueda Autocomplete
  const [docenteSeleccionadoBusqueda, setDocenteSeleccionadoBusqueda] = React.useState(null); // El objeto de docente seleccionado en la búsqueda
  const [textoBusqueda, setTextoBusqueda] = React.useState(''); // El texto que el usuario está escribiendo

  // --- LÓGICA DE FILTRADO MEMORIZADA ---
  const docentesFiltrados = React.useMemo(() => {
    // Caso 1: Si el usuario ha seleccionado un docente específico del Autocomplete, se muestra solo ese.
    if (docenteSeleccionadoBusqueda) {
      return [docenteSeleccionadoBusqueda];
    }
    // Caso 2: Si la barra de búsqueda está vacía, se muestran todos los docentes.
    if (!textoBusqueda) {
      return datosIniciales;
    }
    // Caso 3: Si hay texto, se filtra la lista completa.
    const busquedaLower = textoBusqueda.toLowerCase();
    return datosIniciales.filter(docente => {
      const nombreCompleto = `${docente.nombre || ''} ${docente.apellidos || ''}`.toLowerCase();
      const cedula = docente.cedula || '';
      return nombreCompleto.includes(busquedaLower) || cedula.includes(busquedaLower);
    });
  }, [datosIniciales, textoBusqueda, docenteSeleccionadoBusqueda]); // Se recalcula si cambian los datos, el texto o la selección.

  // --- MANEJADORES DE EVENTOS ---

  // "Enrutador" de acciones que vienen de las tarjetas de docente.
  const handleAction = (action, docente) => {
    setDocenteSeleccionado(docente); // Guarda el docente afectado por la acción.
    if (action === 'assign') { // Acción para abrir el modal de asignar carga.
      setModalAsignarOpen(true);
    } else { // Acciones 'edit' o 'view'.
      setModoModal(action);
      setModalOpen(true);
    }
  };

  // Abre el modal en modo 'agregar'.
  const handleOpenAddModal = () => {
    setDocenteSeleccionado(null); // Asegura que no haya datos de edición.
    setModoModal('add');
    setModalOpen(true);
  };

  // Cierra el modal principal y resetea el docente seleccionado.
  const handleCloseModal = () => {
    setModalOpen(false);
    setDocenteSeleccionado(null);
  };

  // Prepara los datos y llama a la utilidad para exportar a Excel.
  const handleExportarDocentes = () => {
    if (!docentesFiltrados || docentesFiltrados.length === 0) {
      alert("No hay docentes en la vista actual para exportar.");
      return;
    }
    const datosParaExportar = docentesFiltrados.map(docente => ({
      'Cédula': docente.cedula,
      'Nombre': docente.nombre,
      'Apellidos': docente.apellidos,
      'Email': docente.email,
      'Teléfono': docente.telefono,
      'Cargo': docente.cargo,
      'Especialidad': docente.especialidad,
      'Fecha de Ingreso': docente.fecha_ingreso ? format(new Date(docente.fecha_ingreso), 'dd/MM/yyyy') : '',
      'Estado': docente.estado,
      'Fecha de Nacimiento': docente.fecha_nacimiento ? format(new Date(docente.fecha_nacimiento), 'dd/MM/yyyy') : '',
      'Dirección': docente.direccion,
      'Título Universitario': docente.titulo_universitario,
    }));
    exportToExcel(datosParaExportar, 'Reporte_Docentes.xlsx');
  };

  // Determina el título del modal principal dinámicamente.
  const tituloModal = modoModal === 'edit' ? 'Editar Docente' : 'Agregar Nuevo Docente';

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      {/* Encabezado y botones de acción principales. */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2, mr: 2 }}>
        <Typography variant="h4" sx={{ margin: 0, fontWeight: 'bold' }}>Gestión de Docentes</Typography>
        <Box>
          <Button startIcon={<FileUploadIcon />} variant="outlined" onClick={() => setModalImportarOpen(true)} sx={{ mr: 2, fontSize: '15px', py: 2 }}>
            Importar
          </Button>
          <Button startIcon={<PublishIcon />} variant="outlined" onClick={handleExportarDocentes} disabled={docentesFiltrados.length === 0} sx={{ mr: 2, fontSize: '15px', py: 2 }}>
            Exportar a Excel
          </Button>
          <Button startIcon={<GroupAddIcon/>} variant="contained" size="large" sx={{ fontSize: '15px', py: 2}} onClick={handleOpenAddModal}>
            Agregar Docente
          </Button>
        </Box>
      </Box>

      {/* Barra de búsqueda con Autocomplete. */}
      <Autocomplete 
        options={textoBusqueda.length > 0 ? (datosIniciales || []) : []} // Las opciones solo aparecen si el usuario escribe.
        getOptionLabel={(option) => `${option.nombre} ${option.apellidos} - C.I: ${option.cedula}`}
        value={docenteSeleccionadoBusqueda || null}
        onChange={(event, newValue) => {
          setDocenteSeleccionadoBusqueda(newValue);
          if (!newValue) setTextoBusqueda(''); // Si se limpia, resetea el texto.
        }}
        inputValue={textoBusqueda || ''}
        onInputChange={(event, newInputValue) => {
          setTextoBusqueda(newInputValue);
          if (newInputValue) setDocenteSeleccionadoBusqueda(null); // Si se escribe, se anula la selección.
        }}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        noOptionsText="No se encontraron coincidencias"
        renderInput={(params) => (
          <TextField {...params} label='Buscar Docente' placeholder='Buscar por nombre, apellidos o cédula...' />
        )}
        sx={{ my: 3, pr: 2 }}
      />

      {/* La cuadrícula de tarjetas de docentes. */}
      <Box sx={{ mr: 2 }}>
        <TablaDoncentes docentesFiltrados={docentesFiltrados} onAction={handleAction} />
      </Box>

      {/* Modal para Agregar/Editar (usando FormularioDocente). */}
      <ModalGenerico
        open={modalOpen && (modoModal === 'add' || modoModal === 'edit')}
        onClose={handleCloseModal}
        titulo={tituloModal}
      >
        <FormularioDocente datosAeditar={docenteSeleccionado} onClose={handleCloseModal} />
      </ModalGenerico>
      
      {/* Modal para Ver Detalles. */}
      {docenteSeleccionado && (
        <ModalVerPersona
          open={modalOpen && modoModal === 'view'}
          onClose={handleCloseModal}
          data={docenteSeleccionado}
          vistaProfesor={true}
          onOpenAssignModal={() => handleAction('assign', docenteSeleccionado)}
        />
      )}

      {/* Modal para Asignar Carga. */}
      {docenteSeleccionado && (
        <ModalAsignarCarga
          open={modalAsignarOpen}
          onClose={() => setModalAsignarOpen(false)}
          docente={docenteSeleccionado}
          aniosDisponibles={aniosDisponibles}
          seccionesDisponibles={seccionesDisponibles}
          materiasDisponibles={materiasDisponibles}
        />
      )}

      {/* Modal para Importar Docentes. */}
      <ModalImportarDocentes 
        open={modalImportarOpen} 
        onClose={() => setModalImportarOpen(false)} 
      />
    </>
  );
}

export default GestionDocentes;