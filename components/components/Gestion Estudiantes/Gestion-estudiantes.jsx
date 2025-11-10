'use client';

import React from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TablaEstudiantes from './Tablas/Tabla-estudiantes';
import ModalAgregarEstudiante from './Modales/ModalAgregarEstudiante';
import FiltrosGestionEstudiantes from './FiltrosGestionEstudiantes';
import ModalVerPersona from './Modales/ModalVerPersona';
import { borrarEstudiante } from '@/actions/estudianteActions';
import ModalImportar from './Modales/ModalImportar';
import { exportToExcel } from '@/lib/exportUtils';
import { format } from 'date-fns'; // Necesitaremos 'format'

const GestionEstudiantes = ( { datosIniciales, aniosDisponibles, seccionesDisponibles }) => {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modoModal, setModoModal] = React.useState('add'); // 'add' o 'edit' o 'view' o 'delete'
  const [modalImportarOpen, setModalImportarOpen] = React.useState(false);

  const [isPending, startTransition] = React.useTransition();
  const [mensaje, setMensaje] = React.useState('');

  const [estudianteSeleccionado, setEstudianteSeleccionado] = React.useState(null);
  const [textoBusqueda, setTextoBusqueda] = React.useState('');

  const [añoSeleccionado, setAñoSeleccionado] = React.useState('');
  const [seccionSeleccionada, setSeccionSeleccionada] = React.useState('');
  const [estudianteBuscado, setEstudianteBuscado] = React.useState(null);

  const anioOptions = React.useMemo(() => {
    return aniosDisponibles.map(anio => ({ 
      value: anio.id_anio, 
      label: anio.nombre 
    }));
  }, [aniosDisponibles]);

  const seccionOptions = React.useMemo(() => {
    // Si no hay un año seleccionado, no mostramos ninguna sección
    if (!añoSeleccionado) return [];

    // Filtramos las secciones que pertenecen al año seleccionado
    return seccionesDisponibles
      .filter(seccion => seccion.anio_id === añoSeleccionado)
      .map(seccion => ({ 
        value: seccion.id_seccion, 
        label: `Sección ${seccion.letra_seccion}` 
      }));
  }, [añoSeleccionado, seccionesDisponibles]);

  const estudianteFiltrados = React.useMemo(() => {
    if (estudianteBuscado) return [estudianteBuscado];
    
    // Si no se ha seleccionado una sección, no mostramos nada
    if (!seccionSeleccionada) return [];

    return datosIniciales.filter(est => est.seccion_actual_id === seccionSeleccionada);

  }, [seccionSeleccionada, estudianteBuscado, datosIniciales])

  const handleAnioChange = (nuevoAnioId) => {
    setAñoSeleccionado(nuevoAnioId);

    setSeccionSeleccionada(''); 
  };

  const handleEstudianteBuscadoChange = (newValue) => {
    setEstudianteBuscado(newValue);
    // Si limpiamos la selección, también limpiamos el texto
    if (!newValue) {
      setTextoBusqueda('');
    }
  };

  const handleTableAction = (action, estudiante) => {
    setMensaje(''); // Limpiamos mensajes anteriores

    if (action === 'view' || action === 'edit') {
      // Si es ver o editar, abrimos el modal como antes
      setEstudianteSeleccionado(estudiante);
      setModoModal(action);
      setModalOpen(true);

    } else if (action === 'delete') {
      // Si es borrar, mostramos una confirmación
      const confirmacion = window.confirm(
        `¿Estás seguro de que quieres eliminar a ${estudiante.nombre} ${estudiante.apellidos}? Esta acción no se puede deshacer.`
      );

      if (confirmacion) {
        // Si el usuario confirma, llamamos a la Server Action
        startTransition(async () => {
          const resultado = await borrarEstudiante(estudiante.cedula);
          setMensaje(resultado.message);
        });
      }
    }
  };

  // --- FUNCIÓN PARA ABRIR EL MODAL EN MODO "AGREGAR" ---
  const handleOpenAddModal = () => {
    setEstudianteSeleccionado(null); // Limpiamos por si había algo seleccionado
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

    // 1. Mapeamos los datos para darles un formato limpio y legible en español.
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
    
    // 2. Llamamos a nuestra función de utilidad.
    exportToExcel(datosParaExportar, 'Reporte_Estudiantes.xlsx');
  };

  const mostrarTabla = (añoSeleccionado && seccionSeleccionada) || estudianteBuscado;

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
        
        <FiltrosGestionEstudiantes año={añoSeleccionado} onAñoChange={handleAnioChange} añoOptions={anioOptions}
        seccion={seccionSeleccionada} onSeccionChange={setSeccionSeleccionada} seccionOptions={seccionOptions}
        todosLosEstudiantes={datosIniciales} estudianteBuscado={estudianteBuscado} onEstudianteBuscadoChange={handleEstudianteBuscadoChange}
        onAgregarEstudiante={handleOpenAddModal} onImportarDatos={() => setModalImportarOpen(true)}
        onExportar={handleExportarEstudiantes} exportarDisabled={estudianteFiltrados.length === 0}
        textoBusqueda={textoBusqueda} onTextoBusquedaChange={setTextoBusqueda}/>

        <Box sx={{ p: 4, borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#f9f9f9', mr: 2}}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>Lista de Estudiantes</Typography>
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

        <ModalAgregarEstudiante 
        open={modalOpen && (modoModal === 'add' || modoModal === 'edit')} 
        onClose={handleCloseModal} 
        datosAeditar={modoModal === 'edit' ? estudianteSeleccionado : null}
        seccionSeleccionadaId={seccionSeleccionada} 
        aniosDisponibles={anioOptions} 
        seccionesDisponibles={seccionOptions} 
        />
        
        {estudianteSeleccionado && (
          <ModalVerPersona 
            open={modalOpen && modoModal === 'view'}
            onClose={handleCloseModal}
            data={estudianteSeleccionado}
          />
        )}

        <ModalImportar 
        open={modalImportarOpen} 
        onClose={() => setModalImportarOpen(false)} 
      />
      </>
    );
}

export default GestionEstudiantes;
