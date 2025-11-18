import React from 'react';
import { Typography, Box, Button, Chip } from '@mui/material';
import BotonesRegistros from './Botones-Registros-Diario'; // Componente para la barra de filtros
import TablarRegistroDiario from './TablarRegistroDiario'; // Componente para la tabla de asistencia
import { guardarAsistenciaDiaria } from '@/actions/asistenciaActions'; // Server Action para guardar los datos
import { format } from 'date-fns'; // Librería para formatear fechas (aunque no se usa directamente, es buena práctica tenerla si se necesita)
import ModalDetalleAsistencia from './ModalDetalleAsistencia'; // Componente para el modal de detalles por materia
import ModalHistorialEstudiante from './ModalHistorialEstudiante'; // Componente para el modal de historial del estudiante

// Función de ayuda para convertir una fecha a un string 'YYYY-MM-DD' en UTC.
// Es CRUCIAL usar UTC para evitar que la fecha cambie de día debido a la zona horaria del servidor o del cliente.
const toLocalDateString = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0'); // Mes es 0-indexado
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Componente principal para la vista de registro de asistencia diaria.
 */
export default function RegistroDiario( { vistaProfesor = false, fuenteDeDatos, asistencias, aniosDisponibles, seccionesDisponibles } ) {
  // --- GESTIÓN DE ESTADO ---
  
  // Estado para los filtros controlados por el usuario
  const [añoSeleccionado, setAñoSeleccionado] = React.useState(''); 
  const [seccionSeleccionada, setSeccionSeleccionada] = React.useState('');
  const [busqueda, setBusqueda] = React.useState('');
  const [fecha, setFecha] = React.useState(new Date()); 

  // Estado para la comunicación con el servidor (Server Actions)
  // `useTransition` permite actualizar el estado sin bloquear la UI.
  const [isPending, startTransition] = React.useTransition(); // `isPending` es true mientras la acción se ejecuta.
  const [mensaje, setMensaje] = React.useState(''); // Para mensajes de éxito/error al guardar.

  // ¡El estado más importante! Contiene los datos que se muestran y se editan en la tabla.
  const [attendanceData, setAttendanceData] = React.useState([]);

  // Estado para controlar el modal de detalles
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modoModal, setModoModal] = React.useState(''); // 'detalle' o 'historial'
  const [personaSeleccionada, setPersonaSeleccionada] = React.useState(null); // Más genérico


  // --- CÁLCULOS MEMORIZADOS (OPTIMIZACIÓN) ---

  // `useMemo` para transformar la lista de años al formato {value, label}.
  // Solo se recalcula si `aniosDisponibles` cambia.
  const anioOptions = React.useMemo(() => {
    if (!aniosDisponibles) return []; 
    return aniosDisponibles.map(anio => ({ value: anio.id_anio, label: anio.nombre }));
  }, [aniosDisponibles]);

  // `useMemo` para filtrar las secciones que pertenecen al año seleccionado.
  // Solo se recalcula si `añoSeleccionado` o `seccionesDisponibles` cambian.
  const seccionOptions = React.useMemo(() => {
    if (!añoSeleccionado || !seccionesDisponibles) return [];
    return seccionesDisponibles
      .filter(seccion => seccion.anio_id === añoSeleccionado)
      .map(seccion => ({ value: seccion.id_seccion, label: `Sección ${seccion.letra_seccion}` }));
  }, [añoSeleccionado, seccionesDisponibles]);

  // Pre-procesa el array de asistencias en un objeto anidado para búsquedas ultrarrápidas (O(1)).
  // El formato es: { cedula: { 'YYYY-MM-DD': asistenciaObject } }
  // `useMemo` es vital aquí para evitar este cálculo costoso en cada renderizado.
  const asistenciasMapeadas = React.useMemo(() => {
    if (!asistencias) return {};
    return asistencias.reduce((acc, asistencia) => {
      const cedula = asistencia.persona_cedula;
      const fechaKey = toLocalDateString(asistencia.fecha);
      if (!acc[cedula]) acc[cedula] = {};
      acc[cedula][fechaKey] = asistencia;
      return acc;
    }, {});
  }, [asistencias]);

  // --- EFECTO PRINCIPAL: PROCESAMIENTO DE DATOS PARA LA TABLA ---
  // Este `useEffect` es el corazón del componente. Se ejecuta cada vez que cambia un filtro o los datos fuente.
  React.useEffect(() => {
  // Empezamos con la lista completa de la fuente de datos.
  let personasParaMostrar = fuenteDeDatos || [];

  // --- PASO 1: APLICAR FILTROS DE CONTEXTO (Año/Sección o Vista de Profesor) ---
  
  if (vistaProfesor) {
    // Para profesores, la lista base es siempre la lista completa.
    // No hacemos nada en este paso. 'personasParaMostrar' ya es la lista de docentes.
  } else {
    // Para estudiantes, la lista base DEPENDE de si hay una sección seleccionada.
    if (seccionSeleccionada) {
      personasParaMostrar = personasParaMostrar.filter(p => p.seccion_actual_id === seccionSeleccionada);
    } else {
      // Si no hay sección seleccionada, no mostramos NADA (a menos que se use la búsqueda global).
      // Se manejará en el siguiente paso.
      personasParaMostrar = [];
    }
  }

  // --- PASO 2: APLICAR FILTRO DE BÚSQUEDA POR TEXTO ---
  if (busqueda) {
    const busquedaLower = busqueda.toLowerCase();

    // Si ya teníamos una lista filtrada por sección, buscamos DENTRO de ella.
    // Si no, buscamos en la lista COMPLETA original.
    const listaParaBuscar = seccionSeleccionada ? personasParaMostrar : (fuenteDeDatos || []);
    
    personasParaMostrar = listaParaBuscar.filter(p =>
      (p.nombre || '').toLowerCase().includes(busquedaLower) ||
      (p.apellidos || '').toLowerCase().includes(busquedaLower) ||
      (p.cedula || '').includes(busquedaLower)
    );
  }
  
  // --- CONSTRUCCIÓN DE LA TABLA (la lógica de adentro no cambia) ---
  const fechaKey = toLocalDateString(fecha);
  const datosParaTabla = personasParaMostrar.map(e => {
    const asistenciaDelDia = asistenciasMapeadas[e.cedula]?.[fechaKey];
    const materiasAsignadas = vistaProfesor 
      ? (e.seccion_docente_materia || []).map(rel => rel.materias)
      : (e.secciones?.seccion_docente_materia || []).map(rel => rel.materias);

    return {
      ...e,
      id: e.cedula,
      nombre: `${e.nombre} ${e.apellidos}`,
      presente: asistenciaDelDia?.status === 'P',
      justificado: asistenciaDelDia?.status === 'J',
      tarde: asistenciaDelDia?.status === 'T',
      observaciones: asistenciaDelDia?.observacion || '',
      detalle_materias: asistenciaDelDia?.asistencias_detalles || [],
      listaMaterias: materiasAsignadas,
    };
  });
  
  setAttendanceData(datosParaTabla);

}, [fuenteDeDatos, asistenciasMapeadas, seccionSeleccionada, busqueda, fecha, vistaProfesor]);
  
// --- MANEJADORES DE EVENTOS ---

  const handleAnioChange = (nuevoAnioId) => {
    setAñoSeleccionado(nuevoAnioId);
    // La misma lógica que en GestionEstudiantes
    const seccionesDeEseAnio = seccionesDisponibles.filter(
    seccion => seccion.anio_id === nuevoAnioId
    );
    if (seccionesDeEseAnio.length > 0) {
    setSeccionSeleccionada(seccionesDeEseAnio[0].id_seccion);
    } else {
    setSeccionSeleccionada('');
    }
  };

  const handleMarcarTodosPresente = () => {
    setAttendanceData(prevData =>
      prevData.map(estudiante => ({
        ...estudiante,
        presente: true,
        justificado: false,
        tarde: false,
      }))
    );
  };
  
  const handleCellChange = (rowIndex, field, newValue) => {
    setAttendanceData(prevData => {
      const updatedData = [...prevData];
      const currentRow = { ...updatedData[rowIndex] };

      if (['presente', 'justificado', 'tarde'].includes(field)) {
          currentRow.presente = field === 'presente' ? newValue : false;
          currentRow.justificado = field === 'justificado' ? newValue : false;
          currentRow.tarde = field === 'tarde' ? newValue : false;
      } else {
          currentRow[field] = newValue;
      }

      updatedData[rowIndex] = currentRow;
      return updatedData;
    });
  };
  
  const handleOpenDetalle = (persona) => {
    setPersonaSeleccionada(persona);
    setModoModal('detalle'); // Ponemos el modo en 'detalle'
    setModalOpen(true);
  };

  // Abrir el modal de HISTORIAL de asistencia
  const handleEstudianteClick  = (persona) => {
    setPersonaSeleccionada(persona);
    setModoModal('historial'); // Ponemos el modo en 'historial'
    setModalOpen(true);
  };

  // Función genérica para cerrar cualquier modal
  const handleCloseModal = () => {
    setModalOpen(false);
    setPersonaSeleccionada(null);
    setModoModal(''); // Limpiamos el modo
  };

  const handleGuardarDetalles = (detalles) => {
    setAttendanceData(prevData =>
      prevData.map(est =>
        est.id === personaSeleccionada.id ? { ...est, detalle_materias: detalles } : est
      )
    );
  };

  const handleGuardarCambios = () => {
    setMensaje('');
    startTransition(async () => {
      const resultado = await guardarAsistenciaDiaria(fecha, attendanceData);
      setMensaje(resultado.message);
    });
  };

  // Variable booleana para simplificar la lógica de renderizado condicional.
  const filtrosActivos = vistaProfesor || seccionSeleccionada || busqueda ;

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      <Typography variant="h5" sx={{ margin: 0, fontWeight: 'bold' }}>Registro de Asistencias</Typography>
      <Typography variant="subtitle2" sx={{ margin: 0, color: 'text.secondary', mb: 2 }}>
        Aquí puedes registrar y gestionar las asistencias diarias.
      </Typography>
      
      <Box sx={{display: 'flex', flexDirection: 'column', mt: 2 }}>
        {/* Se renderiza la barra de filtros, pasándole el estado y los manejadores como props. */}
        {/* ESTA ES LA SECCIÓN CORREGIDA */}
        <BotonesRegistros
          año={añoSeleccionado}
          seccion={seccionSeleccionada}
          busqueda={busqueda}
          onAñoChange={handleAnioChange}
          onSeccionChange={setSeccionSeleccionada}
          onBusquedaChange={(e) => setBusqueda(e.target.value)}
          añoOptions={anioOptions}
          seccionOptions={seccionOptions}
          vistaProfesor={vistaProfesor}
          registroDiario={true}
          registroMensual={false}
          fecha={fecha}
          onFechaChange={setFecha}
          onMarcarTodosPresente={handleMarcarTodosPresente}
          filtrosActivos={filtrosActivos}
        />
        {/* Renderizado condicional: o se muestra la tabla, o se muestra un mensaje de ayuda. */}
        { filtrosActivos ?
          <TablarRegistroDiario fuenteDeDatos={attendanceData} vistaProfesor={vistaProfesor} onCellChange={handleCellChange} onOpenDetalle={handleOpenDetalle} onEstudianteClick={handleEstudianteClick} />
          :
          <Box sx={{  
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              border: '2px dashed #ccc',
              borderRadius: '8px',
              backgroundColor: '#fafafa',
              height: '250px',
              mt: 3
            }}>
              <Typography variant="h6" color="text.secondary">
                Seleccione un Año y una Sección para ver los registros.
              </Typography>
            </Box>
        }
      </Box>

      {/* Sección para el botón de guardar y el mensaje de estado. */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 2 }}>
        {mensaje && <Typography sx={{ mr: 2, color: mensaje.includes('error') ? 'error.main' : 'success.main' }}>{mensaje}</Typography>}
        <Button 
          variant="contained" 
          color="primary" 
          disabled={!filtrosActivos || isPending}
          onClick={handleGuardarCambios}
        >
          {isPending ? 'Guardando...' : 'Guardar Cambios'}
        </Button>
      </Box>

      {/* Renderizado condicional del modal. Solo se monta en el DOM cuando es necesario. */}
      {personaSeleccionada && (
        <>
          <ModalDetalleAsistencia
            open={modalOpen && modoModal === 'detalle'}
            onClose={handleCloseModal}
            fuenteDeDatos={personaSeleccionada}
            onGuardarDetalles={handleGuardarDetalles}
            vistaProfesor={vistaProfesor}
          />
          <ModalHistorialEstudiante
              open={modalOpen && modoModal === 'historial'}
              onClose={handleCloseModal}
              persona={personaSeleccionada}
              asistenciasCompletas={asistencias} 
              vistaProfesor={vistaProfesor}
          />
        </>
      )}    
    </>
  );
}