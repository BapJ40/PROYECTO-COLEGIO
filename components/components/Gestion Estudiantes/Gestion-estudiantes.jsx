'use client';

import React from 'react';
// Importa componentes de Material-UI.
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
// Importa todos los componentes hijos que orquesta.
import TablaEstudiantes from './Tablas/Tabla-estudiantes';
import ModalAgregarEstudiante from './Modales/ModalAgregarEstudiante';
import FiltrosGestionEstudiantes from './FiltrosGestionEstudiantes';
import ModalVerPersona from './Modales/ModalVerPersona';
import ModalImportar from './Modales/ModalImportar';
// Importa la Server Action para borrar estudiantes.
import { borrarEstudiante } from '@/actions/estudianteActions';
// Importa utilidades.
import { exportToExcel } from '@/lib/exportUtils';
import { format } from 'date-fns';

/**
 * Componente principal y controlador para la página de Gestión de Estudiantes.
 */
const GestionEstudiantes = ( { datosIniciales, aniosDisponibles, seccionesDisponibles }) => {
  // --- GESTIÓN DE ESTADO ---
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modoModal, setModoModal] = React.useState('add'); // 'add', 'edit', 'view'
  const [modalImportarOpen, setModalImportarOpen] = React.useState(false);

  const [isPending, startTransition] = React.useTransition();
  const [mensaje, setMensaje] = React.useState('');

  const [estudianteSeleccionado, setEstudianteSeleccionado] = React.useState(null); // Para los modales de acción
  
  // Estado para los filtros
  const [añoSeleccionado, setAñoSeleccionado] = React.useState('');
  const [seccionSeleccionada, setSeccionSeleccionada] = React.useState('');
  const [busquedaEstudiante, setBusquedaEstudiante] = React.useState('');


  // --- LÓGICA MEMORIZADA PARA FILTROS Y DATOS ---
  const anioOptions = React.useMemo(() => aniosDisponibles.map(anio => ({ value: anio.id_anio, label: anio.nombre })), [aniosDisponibles]);
  
  const seccionOptions = React.useMemo(() => {
    if (!añoSeleccionado) return [];
    return seccionesDisponibles
      .filter(seccion => seccion.anio_id === añoSeleccionado)
      .map(seccion => ({ value: seccion.id_seccion, label: `Sección ${seccion.letra_seccion}` }));
  }, [añoSeleccionado, seccionesDisponibles]);

  // `useMemo` para calcular la lista final de estudiantes a mostrar en la tabla.
  const estudianteFiltrados = React.useMemo(() => {
  // Empezamos con la lista completa de todos los estudiantes.
  let estudiantesTemp = datosIniciales || [];

  // --- PASO 1: DETERMINAR LA LISTA BASE (según la sección) ---
  // Si hay una sección seleccionada, nuestra lista de partida son solo
  // los estudiantes de esa sección.
  if (seccionSeleccionada) {
    estudiantesTemp = estudiantesTemp.filter(est => est.seccion_actual_id === seccionSeleccionada);
  } else {
    // Si no hay sección seleccionada, la lista base dependerá de la búsqueda.
    // Si tampoco hay búsqueda, estará vacía.
    if (!busquedaEstudiante) {
      return [];
    }
  }

  // --- PASO 2: APLICAR EL FILTRO DE BÚSQUEDA POR TEXTO ---
  // Si el usuario ha escrito algo, filtramos la lista que determinamos en el paso 1.
  if (busquedaEstudiante) {
    const busquedaLower = busquedaEstudiante.toLowerCase();

    // Si había una sección, busca DENTRO de ella.
    // Si no había sección, 'estudiantesTemp' sigue siendo la lista completa,
    // por lo que la búsqueda será GLOBAL.
    return estudiantesTemp.filter(est => {
      const nombreCompleto = `${est.nombre || ''} ${est.apellidos || ''}`.toLowerCase();
      const cedula = est.cedula || '';
      return nombreCompleto.includes(busquedaLower) || cedula.includes(busquedaLower);
    });
  }
  
  // --- CASO POR DEFECTO ---
  // Si llegamos aquí, significa que no hay búsqueda por texto.
  // Devolvemos la lista base (que será la de la sección, o vacía si no hay sección).
  return estudiantesTemp;

}, [datosIniciales, seccionSeleccionada, busquedaEstudiante]);

  // --- MANEJADORES DE EVENTOS ---
  const handleAnioChange = (nuevoAnioId) => {
    // 1. Actualizamos el año seleccionado (esto no cambia)
    setAñoSeleccionado(nuevoAnioId);
    
    // 2. Buscamos todas las secciones que pertenecen a este nuevo año
    const seccionesDeEseAnio = seccionesDisponibles.filter(
      seccion => seccion.anio_id === nuevoAnioId
    );
  
    // 3. Si encontramos al menos una sección...
    if (seccionesDeEseAnio.length > 0) {
      // ...establecemos la SELECCIÓN a la 'id_seccion' de la PRIMERA que encontramos.
      setSeccionSeleccionada(seccionesDeEseAnio[0].id_seccion);
    } else {
      // Si no hay secciones para ese año, simplemente limpiamos la selección.
      setSeccionSeleccionada('');
    }
  };

  const handleEstudianteBuscadoChange = (newValue) => {
    setEstudianteBuscado(newValue);
    if (!newValue) setTextoBusqueda(''); // Limpia el texto si se deselecciona.
  };

  // "Enrutador" de acciones que vienen de la tabla de estudiantes.
  const handleTableAction = (action, estudiante) => {
    setMensaje('');
    if (action === 'view' || action === 'edit') {
      setEstudianteSeleccionado(estudiante);
      setModoModal(action);
      setModalOpen(true);
    } else if (action === 'delete') {
      const confirmacion = window.confirm(`¿Estás seguro de que quieres eliminar a ${estudiante.nombre} ${estudiante.apellidos}? Esta acción no se puede deshacer.`);
      if (confirmacion) {
        startTransition(async () => {
          const resultado = await borrarEstudiante(estudiante.cedula);
          setMensaje(resultado.message); // Muestra el mensaje de la Server Action.
        });
      }
    }
  };

  const handleOpenAddModal = () => {
    setEstudianteSeleccionado(null);
    setModoModal('add');
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEstudianteSeleccionado(null);
  };

  const handleExportarEstudiantes = () => {
    if (!estudianteFiltrados || estudianteFiltrados.length === 0) {
      alert("No hay estudiantes en la vista actual para exportar.");
      return;
    }
    const datosParaExportar = estudianteFiltrados.map(est => ({
      'Cédula': est.cedula,
      'Nombre': est.nombre,
      'Apellidos': est.apellidos,
      'Fecha de Nacimiento': est.fecha_nacimiento ? format(new Date(est.fecha_nacimiento), 'dd/MM/yyyy') : '',
      'Email': est.email,
      'Teléfono': est.telefono,
      'Año': est.secciones?.anios?.nombre || 'N/A',
      'Sección': est.secciones?.letra_seccion || 'N/A',
      'Estado': est.estado,
      'Nombre del representante': est.nombre_representante,
      'Cédula del representante': est.cedula_representante,
      'Teléfono del representante': est.telefono_representante
    }));
    exportToExcel(datosParaExportar, 'Reporte_Estudiantes.xlsx');
  };

  // Variable booleana para decidir si se muestra la tabla o el mensaje de ayuda.
  const mostrarTabla = estudianteFiltrados.length > 0 || busquedaEstudiante || seccionSeleccionada;

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Gestión de Estudiantes
          </Typography>
          <Typography variant="subtitle1" sx={{ margin: 0, color: 'text.secondary' }}>
            Administra la información y registros de los estudiantes
          </Typography>
        </Box>
      </Box>
      
      {/* Se renderiza el componente de filtros, pasándole todo el estado y los manejadores. */}
      <FiltrosGestionEstudiantes 
        año={añoSeleccionado} onAñoChange={handleAnioChange} añoOptions={anioOptions}
        seccion={seccionSeleccionada} onSeccionChange={setSeccionSeleccionada} seccionOptions={seccionOptions}
        onAgregarEstudiante={handleOpenAddModal} onImportarDatos={() => setModalImportarOpen(true)}
        onExportar={handleExportarEstudiantes} exportarDisabled={estudianteFiltrados.length === 0}
        busqueda={busquedaEstudiante} onBusquedaChange={(e) => setBusquedaEstudiante(e.target.value)}
      />

      <Box sx={{ p: 4, borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#f9f9f9', mr: 2}}>
        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>Lista de Estudiantes</Typography>
        {/* Renderizado condicional de la tabla. */}
        { mostrarTabla ? (
          <TablaEstudiantes estudiantes={estudianteFiltrados} onAction={handleTableAction} />
        ) : (
          <Box sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', border: '2px dashed #ccc', borderRadius: '8px', backgroundColor: '#f0f0f0', height: '200px', mt: 2 }}>
            <Typography variant="h6" color="text.secondary">
              Seleccione un Año y una Sección para mostrar los estudiantes.
            </Typography>
          </Box>
        )}
      </Box>

      {/* Modal para Agregar o Editar. */}
      <ModalAgregarEstudiante 
        open={modalOpen && (modoModal === 'add' || modoModal === 'edit')} 
        onClose={handleCloseModal} 
        datosAeditar={modoModal === 'edit' ? estudianteSeleccionado : null}
        seccionSeleccionadaId={seccionSeleccionada} 
        // --- ¡PROPS RESTAURADAS! ---
        aniosDisponibles={anioOptions} 
        seccionesDisponibles={seccionOptions} 
      />
      
      {/* Modal para Ver Detalles. */}
      {estudianteSeleccionado && (
        <ModalVerPersona 
          open={modalOpen && modoModal === 'view'}
          onClose={handleCloseModal}
          data={estudianteSeleccionado}
        />
      )}

      {/* Modal para Importar. */}
      <ModalImportar 
        open={modalImportarOpen} 
        onClose={() => setModalImportarOpen(false)} 
      />
    </>
  );
}

export default GestionEstudiantes;