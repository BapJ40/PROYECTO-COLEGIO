import React from 'react';
import { Typography, Box, Button, Paper, Menu, MenuItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import BotonesRegistros from '../Registro Diario/Botones-Registros-Diario'; // Componente reutilizado para filtros
import TablaRegistroMensual from './TablaRegistoMensual'; // Tabla específica para la vista mensual
import ModalDetalleAsistencia from '../Registro Diario/ModalDetalleAsistencia'; // Modal para detalles por materia
import { format, getDaysInMonth, isWeekend, parseISO } from 'date-fns'; // Funciones para manejo de fechas
// Iconos de MUI para el menú contextual
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import NotesIcon from '@mui/icons-material/Notes';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CoPresentIcon from '@mui/icons-material/CoPresent';
// Server Action para guardar los cambios en la base de datos
import { guardarCambiosAsistencia } from '@/actions/asistenciaActions';

// Función de ayuda consistente para formatear fechas a 'YYYY-MM-DD' en UTC.
const toLocalDateString = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

/**
 * Componente principal para la vista de registro de asistencia mensual.
 */
export default function RegistroMensual( { vistaProfesor = false, fuenteDeDatos, asistencias, aniosDisponibles, seccionesDisponibles } ) {
  // --- GESTIÓN DE ESTADO ---
  
  // Estado para los filtros de la barra de herramientas
  const [anioSeleccionado, setAnioSeleccionado] = React.useState('');
  const [seccionSeleccionada, setSeccionSeleccionada] = React.useState('');
  const [fechaActual, setFechaActual] = React.useState(new Date());
  const [busqueda, setBusqueda] = React.useState('');
  const onBusquedaChange = (e) => setBusqueda(e.target.value); // Manejador para la búsqueda

  // Estado que contiene los datos procesados y listos para ser renderizados por la tabla.
  const [asistenciasTabla, setAsistenciasTabla] = React.useState([]);

  // Estado para el menú contextual que aparece al hacer clic en una celda
  const [menuAnchor, setMenuAnchor] = React.useState(null); // Elemento de anclaje para el menú
  const [celdaActiva, setCeldaActiva] = React.useState(null); // Guarda la info (fila, columna) de la celda clickeada
  
  // Estado para el modal de detalles
  const [modalDetalleOpen, setModalDetalleOpen] = React.useState(false);

  // Estado para la comunicación con el servidor
  const [isPending, startTransition] = React.useTransition();
  const [mensaje, setMensaje] = React.useState('');


  // --- CÁLCULOS MEMORIZADOS (OPTIMIZACIÓN) ---

  const anioOptions = React.useMemo(() => { if (!aniosDisponibles) return []; return aniosDisponibles.map(anio => ({ value: anio.id_anio, label: anio.nombre })); }, [aniosDisponibles]);
  const seccionOptions = React.useMemo(() => { if (!anioSeleccionado || !seccionesDisponibles) return []; return seccionesDisponibles.filter(seccion => seccion.anio_id === anioSeleccionado).map(seccion => ({ value: seccion.id_seccion, label: `Sección ${seccion.letra_seccion}` })); }, [anioSeleccionado, seccionesDisponibles]);
  
  // Mapeo de asistencias para búsqueda rápida (O(1))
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

  // --- EFECTO PRINCIPAL: PROCESAMIENTO Y CONSTRUCCIÓN DE DATOS PARA LA TABLA ---

  React.useEffect(() => {
    // 1. Filtrado de personas (estudiantes o docentes)
    let personasFiltradas;
    if (vistaProfesor) {
      personasFiltradas = fuenteDeDatos || [];
    } else {
      if (!seccionSeleccionada || !fuenteDeDatos) {
        setAsistenciasTabla([]);
        return;
      }
      personasFiltradas = fuenteDeDatos.filter(item => item.seccion_actual_id === seccionSeleccionada);
    }
    
    // 2. Construcción de la estructura de datos para la tabla mensual
    const diasDelMes = getDaysInMonth(fechaActual);
    
    const datosParaTabla = personasFiltradas.map(persona => {
      let fila = { ...persona, nombre: `${persona.nombre} ${persona.apellidos}` };

      // Se obtienen las materias de forma adaptativa
      const materiasAsignadas = vistaProfesor
        ? (persona.seccion_docente_materia || []).map(rel => rel.materias)
        : (persona.secciones?.seccion_docente_materia || []).map(rel => rel.materias);
      fila.listaMaterias = materiasAsignadas;

      // Se itera por cada día del mes para crear las columnas de asistencia (dia_1, dia_2...)
      for (let dia = 1; dia <= diasDelMes; dia++) {
        const fechaKey = toLocalDateString(new Date(fechaActual.getFullYear(), fechaActual.getMonth(), dia));
        const asistenciaDia = asistenciasMapeadas[fila.cedula]?.[fechaKey];
        
        fila[`dia_${dia}`] = asistenciaDia || { status: 'A', observacion: '', asistencias_detalles: [] };
      }
      return fila;
    });

    // 3. Actualización del estado que renderizará la tabla
    setAsistenciasTabla(datosParaTabla);

  }, [fuenteDeDatos, asistenciasMapeadas, seccionSeleccionada, fechaActual, vistaProfesor]);


  // --- MANEJADORES DE EVENTOS ---

  const handleAnioChange = (nuevoAnioId) => {
    setAnioSeleccionado(nuevoAnioId);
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

  const handleCeldaClick = (event, rowIndex, field) => {
    setMenuAnchor(event.currentTarget);
    setCeldaActiva({ rowIndex, field });
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleStatusChange = (newStatus) => {
    if (celdaActiva === null) return;
    const { rowIndex, field } = celdaActiva;
    
    setAsistenciasTabla(prev => 
      // 1. Creamos un nuevo array
      prev.map((fila, index) => {
        // Si no es la fila que buscamos, la devolvemos sin cambios
        if (index !== rowIndex) return fila;
        
        // 2. Si es la fila correcta, creamos una nueva fila clonada
        //    y un nuevo objeto clonado para el día, actualizando solo el status
        return {
          ...fila,
          [field]: {
            ...(fila[field] || {}), // Copia las propiedades existentes del día
            status: newStatus,
          },
        };
      })
    );
    // Limpiamos los estados de la acción
    setMenuAnchor(null);
    setCeldaActiva(null);
  };

  const handleOpenModalDetalle = () => {
    if (!celdaActiva) return;
    setModalDetalleOpen(true);
    handleMenuClose();
    setMenuAnchor(null);
  };

  // Esta función se pasa al modal de detalles. Se ejecuta cuando ese modal se cierra.
  const handleCloseDetalleModal = () => {
    setModalDetalleOpen(false);
    setCeldaActiva(null); // ¡Limpiamos 'celdaActiva' al CERRAR el modal de detalles!
  };

  const handleGuardarDetalles = (detalles) => {
    if (celdaActiva === null) return;
    const { rowIndex, field } = celdaActiva;

    setAsistenciasTabla(prev =>
      prev.map((fila, index) => {
        if (index !== rowIndex) return fila;
        return {
          ...fila,
          [field]: {
            ...(fila[field] || {}),
            asistencias_detalles: detalles,
          },
        };
      })
    );
  };

  const handleGuardarCambios = () => {
    setMensaje('');
    startTransition(async () => {
      const cambios = [];
      asistenciasTabla.forEach(fila => {
        Object.keys(fila).forEach(key => {
          if (key.startsWith('dia_')) {
            const dia = parseInt(key.split('_')[1]);
            const fecha = toLocalDateString(new Date(fechaActual.getFullYear(), fechaActual.getMonth(), dia));
            const asistenciaDelDia = fila[key];

            if (asistenciaDelDia.status) {
              cambios.push({
                cedula: fila.cedula,
                fecha: fecha,
                status: asistenciaDelDia.status,
                observacion: asistenciaDelDia.observacion,
                detalles: asistenciaDelDia.asistencias_detalles || [],
              });
            }
          }
        });
      });

      if (cambios.length > 0) {
        const resultado = await guardarCambiosAsistencia(cambios);
        setMensaje(resultado.message);
      } else {
        setMensaje("No hay cambios para guardar.");
      }
    });
  };

  const filtrosActivos = vistaProfesor || seccionSeleccionada;

  const estudianteParaModal = React.useMemo(() => {
    if (!celdaActiva) return null;
    const { rowIndex, field } = celdaActiva;
    const filaCompleta = asistenciasTabla[rowIndex];
    
    // Si la fila no existe, no devolvemos nada
    if (!filaCompleta) return null;
    
    const datosDelDia = filaCompleta[field] || {};
    
    return {
      nombre: filaCompleta.nombre,
      listaMaterias: filaCompleta.listaMaterias,
      // Usamos el nombre correcto 'detalle_materias' que espera el modal
      detalle_materias: datosDelDia.asistencias_detalles, 
    };
  }, [celdaActiva, asistenciasTabla]);

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      <Typography variant="h5" sx={{ margin: 0, fontWeight: 'bold' }}>Registro de Asistencias Mensual</Typography>
      <Typography variant="subtitle2" sx={{ margin: 0, color: 'text.secondary', mb: 2 }}>Aquí puedes registrar y gestionar las asistencias mensuales.</Typography>

      <Box sx={{ my: 2 }}>
        {/* Se le pasan todos los estados y manejadores al componente de filtros para que los controle. */}
        <BotonesRegistros
          año={anioSeleccionado}
          seccion={seccionSeleccionada}
          onAñoChange={handleAnioChange}
          onSeccionChange={setSeccionSeleccionada}
          añoOptions={anioOptions}
          seccionOptions={seccionOptions}
          busqueda={busqueda}
          onBusquedaChange={onBusquedaChange}
          vistaProfesor={vistaProfesor}
          fecha={fechaActual}
          onFechaChange={setFechaActual}
          registroDiario={false} // Se le indica que NO muestre los filtros de la vista diaria
          registroMensual={true}  // Se le indica que SÍ muestre los filtros de la vista mensual
        />

        <Paper elevation={3} sx={{ p: 2, borderRadius: '8px' }}>
          { filtrosActivos ?
            <TablaRegistroMensual 
              fuenteDeDatos={asistenciasTabla}
              fechaSeleccionada={fechaActual}
              vistaProfesor={vistaProfesor}
              onCeldaClick={handleCeldaClick}            
            /> :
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
        </Paper>
      </Box>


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

      {/* El menú contextual para las celdas */}
      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>
        <MenuItem onClick={() => handleStatusChange('P')}><ListItemIcon><CheckCircleIcon fontSize="small" color="success" /></ListItemIcon><ListItemText>Presente</ListItemText></MenuItem>
        <MenuItem onClick={() => handleStatusChange('A')}><ListItemIcon><CancelIcon fontSize="small" color="error" /></ListItemIcon><ListItemText>Ausente</ListItemText></MenuItem>
        <MenuItem onClick={() => handleStatusChange('T')}><ListItemIcon><AccessTimeIcon fontSize="small" color="warning" /></ListItemIcon><ListItemText>Tarde</ListItemText></MenuItem>
        <MenuItem onClick={() => handleStatusChange('J')}><ListItemIcon><CoPresentIcon fontSize="small" color="info" /></ListItemIcon><ListItemText>Justificado</ListItemText></MenuItem>
        {/*
          Solo mostramos el divisor y la opción de detalles
          si NO estamos en la vista de profesor.
        */}
        {!vistaProfesor && <Divider />}
  
        {!vistaProfesor && (
          <MenuItem onClick={handleOpenModalDetalle}>
            <ListItemIcon><NotesIcon fontSize="small" /></ListItemIcon>
            <ListItemText>Modificar / Ver Detalles</ListItemText>
          </MenuItem>
        )}
      </Menu>

      {/* El modal para los detalles, se renderiza solo cuando es necesario */}
      {estudianteParaModal && (
        <ModalDetalleAsistencia
          open={modalDetalleOpen}
          onClose={handleCloseDetalleModal}
          fuenteDeDatos={estudianteParaModal}
          onGuardarDetalles={handleGuardarDetalles}
          vistaProfesor={vistaProfesor}
        />
      )}
    </>
  );
}