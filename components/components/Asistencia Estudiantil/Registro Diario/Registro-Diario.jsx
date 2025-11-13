import React from 'react';
import { Typography, Box, Button } from '@mui/material';
import BotonesRegistros from './Botones-Registros-Diario'; // Componente para la barra de filtros
import TablarRegistroDiario from './TablarRegistroDiario'; // Componente para la tabla de asistencia
import { guardarAsistenciaDiaria } from '@/actions/asistenciaActions'; // Server Action para guardar los datos
import { format } from 'date-fns'; // Librería para formatear fechas (aunque no se usa directamente, es buena práctica tenerla si se necesita)
import ModalDetalleAsistencia from './ModalDetalleAsistencia'; // Componente para el modal de detalles por materia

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
  const [modalDetalleOpen, setModalDetalleOpen] = React.useState(false);
  const [estudianteParaDetalle, setEstudianteParaDetalle] = React.useState(null);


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
    // 1. FILTRADO ADAPTATIVO: Se filtra la lista de personas (estudiantes o docentes).
    let personasFiltradas;
    if (vistaProfesor) {
      personasFiltradas = fuenteDeDatos || []; // Para profesores, se usa la lista completa.
    } else {
      if (!seccionSeleccionada || !fuenteDeDatos) { // Para estudiantes, se requiere una sección.
        setAttendanceData([]);
        return; // Salida temprana si no hay nada que filtrar.
      }
      personasFiltradas = fuenteDeDatos.filter(p => p.seccion_actual_id === seccionSeleccionada);
    }

    // Aplica el filtro de búsqueda de texto a la lista ya filtrada.
    if (busqueda) {
      const busquedaLower = busqueda.toLowerCase();
      personasFiltradas = personasFiltradas.filter(p =>
        (p.nombre || '').toLowerCase().includes(busquedaLower) ||
        (p.apellidos || '').toLowerCase().includes(busquedaLower) ||
        (p.cedula || '').includes(busquedaLower)
      );
    }
  
    // 2. CONSTRUCCIÓN DE LA TABLA: Se mapean las personas filtradas al formato que la tabla necesita.
    const fechaKey = toLocalDateString(fecha);
    const datosParaTabla = personasFiltradas.map(e => {
      // Busca la asistencia guardada para esta persona en esta fecha específica.
      const asistenciaDelDia = asistenciasMapeadas[e.cedula]?.[fechaKey];
      // Determina la lista de materias de forma adaptativa.
      const materiasAsignadas = vistaProfesor 
        ? (e.seccion_docente_materia || []).map(rel => rel.materias)
        : (e.secciones?.seccion_docente_materia || []).map(rel => rel.materias);

      return {
        id: e.cedula,
        nombre: `${e.nombre} ${e.apellidos}`,
        presente: asistenciaDelDia?.status === 'P',
        justificado: asistenciaDelDia?.status === 'J',
        tarde: asistenciaDelDia?.status === 'T',
        observaciones: asistenciaDelDia?.observacion || '',
        detalle_materias: asistenciaDelDia?.asistencias_detalles || [],
        listaMaterias: materiasAsignadas, // Se pasa al modal.
      };
    });
  
    // 3. ACTUALIZACIÓN DE ESTADO: Se actualiza el estado `attendanceData` con los datos recién procesados.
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

      // Lógica de exclusión para los checkboxes de asistencia.
      if (typeof newValue === 'boolean') {
        currentRow.presente = false;
        currentRow.justificado = false;
        currentRow.tarde = false;
      }
      currentRow[field] = newValue; // Se activa el checkbox seleccionado o se actualiza el texto.
      
      updatedData[rowIndex] = currentRow;
      return updatedData;
    });
  };
  
  const handleOpenDetalle = (estudiante) => {
    setEstudianteParaDetalle(estudiante);
    setModalDetalleOpen(true);
  };

  const handleGuardarDetalles = (detalles) => {
    setAttendanceData(prevData =>
      prevData.map(est =>
        est.id === estudianteParaDetalle.id ? { ...est, detalle_materias: detalles } : est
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
  const filtrosActivos = vistaProfesor || seccionSeleccionada;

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
          busquedaDisabled={!filtrosActivos}
          onMarcarTodosPresente={handleMarcarTodosPresente}
          filtrosActivos={filtrosActivos}
        />

        {/* Renderizado condicional: o se muestra la tabla, o se muestra un mensaje de ayuda. */}
        { filtrosActivos ?
          <TablarRegistroDiario fuenteDeDatos={attendanceData} vistaProfesor={vistaProfesor} onCellChange={handleCellChange} onOpenDetalle={handleOpenDetalle} />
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
      {estudianteParaDetalle && (
        <ModalDetalleAsistencia
          open={modalDetalleOpen}
          onClose={() => setModalDetalleOpen(false)}
          fuenteDeDatos={estudianteParaDetalle}
          onGuardarDetalles={handleGuardarDetalles}
          vistaProfesor={vistaProfesor}
        />
      )}
    </>
  );
}