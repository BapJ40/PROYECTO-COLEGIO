import React from 'react';
import { Box, Typography, Paper, Tooltip, Badge } from '@mui/material';
// Importa el componente de gráfico de barras de la librería de gráficos de MUI/X.
import { BarChart } from '@mui/x-charts/BarChart';
// Importa componentes reutilizables.
import GenericTable from '../../Componente generico/TablaBase';
import ModalVerDetallesDia from './ModalVerDetallesDia';
// Importa funciones de `date-fns` para formateo y cálculos de fechas.
import { format, getMonth } from 'date-fns';
import { es } from 'date-fns/locale';

// Función de ayuda para obtener el color según el estado de asistencia.
const getAsistenciaColor = (status) => {
  switch (status) {
    case 'P': return '#4CAF50';
    case 'J': return '#2196F3';
    case 'A': return '#F44336';
    case 'T': return '#FFC107';
    default: return '#E0E0E0';
  }
};

/**
 * Componente de celda de solo lectura para mostrar un indicador visual de asistencia.
 */
const CeldaAsistencia = ({ value, onClick }) => {
  if (!value) return null;
  // Comprueba si el registro de asistencia tiene detalles por materia.
  const tieneDetalles = value.asistencias_detalles && value.asistencias_detalles.length > 0;

  return (
    <Tooltip title={tieneDetalles ? "Ver detalles de este día" : (value.observacion || 'Sin observación')} arrow>
      <Box 
        onClick={onClick}
        sx={{ 
          bgcolor: getAsistenciaColor(value.status), 
          width: '30px', height: '30px', borderRadius: 1,
          cursor: 'pointer', position: 'relative'
        }}
      >
        {tieneDetalles && (
          <Badge 
            variant="dot" color="error" 
            sx={{ position: 'absolute', top: 5, right: 5 }}
          />
        )}
      </Box>
    </Tooltip>
  );
};

/**
 * Componente principal para renderizar la tabla y el gráfico de reportes.
 * @param {object} props - Las props del componente.
 * @param {object} props.data - El objeto que contiene todos los datos procesados para el reporte.
 * @param {Array} props.diasHabiles - Un array de fechas de los días hábiles del reporte.
 * @param {boolean} [props.vistaProfesor=false] - Flag para adaptar la UI.
 * @param {string} props.tipoReporte - El tipo de reporte a renderizar ('mensual' o 'lapso').
 */
export default function TablaReportes({ data, diasHabiles, vistaProfesor = false, tipoReporte }) {
  // --- ESTADO LOCAL PARA EL MODAL DE DETALLES ---
  const [modalDetalleOpen, setModalDetalleOpen] = React.useState(false);
  const [detalleSeleccionado, setDetalleSeleccionado] = React.useState(null);

  // `useCallback` memoriza la función para que no se vuelva a crear en cada renderizado,
  // lo que es una optimización, especialmente si se pasa a componentes hijos memorizados.
  const handleAbrirModalDetalle = React.useCallback((asistenciaDia, nombreEstudiante, fecha) => {
    setDetalleSeleccionado({ asistenciaDia, nombrePersona: nombreEstudiante, fecha });
    setModalDetalleOpen(true);
  }, []);

  const handleCerrarModalDetalle = () => setModalDetalleOpen(false);
  
  // --- GENERACIÓN DINÁMICA DE COLUMNAS CON useMemo ---
  const columnasReportes = React.useMemo(() => {
    // Si no hay días hábiles, no se pueden generar columnas.
    if (!diasHabiles || diasHabiles.length === 0) return [];

    let columnasVariables;
    
    // La estructura de las columnas cambia completamente según el tipo de reporte.
    if (tipoReporte === 'mensual') {
      // Para reportes mensuales, se crea una columna por cada día hábil.
      columnasVariables = diasHabiles.map(dia => ({
        field: toLocalDateString(dia), // El 'field' es la fecha en formato 'YYYY-MM-DD'.
        headerName: format(dia, 'd'), // El encabezado es solo el número del día.
        align: 'center',
        component: ({ value, rowData }) => (
          <CeldaAsistencia 
            value={value} 
            // Al hacer clic, se abre el modal con los detalles de este día.
            onClick={() => handleAbrirModalDetalle(value, rowData.nombre, dia.toISOString())}
          />
        ),
      }));
    } else { // Para reportes por lapso
      // Se obtienen los meses únicos que existen en el rango del lapso.
      const mesesDelLapso = [...new Set(diasHabiles.map(dia => getMonth(dia)))];
      // Se crea una columna por cada mes.
      columnasVariables = mesesDelLapso.map(mes => ({
        field: `mes_${mes}`, // El 'field' es, ej: 'mes_8' para Septiembre.
        headerName: format(new Date(0, mes), 'MMM', { locale: es }).replace('.',''), // Encabezado: 'Sep', 'Oct', etc.
        align: 'center',
        component: ({ value }) => {
          // El 'value' aquí es el objeto { presentes, totalDias } calculado en el componente padre.
          if (!value) return <Typography variant="body2">N/A</Typography>;
          const { presentes, totalDias } = value;
          const porcentaje = totalDias > 0 ? Math.round((presentes / totalDias) * 100) : 0;
          const texto = `${presentes}/${totalDias} (${porcentaje}%)`;
          return <Typography variant="body2">{texto}</Typography>;
        },
      }));
    }

    // Se combinan las columnas fijas con las variables y la columna de total.
    return [
      { field: 'nombre', headerName: vistaProfesor ? 'Estudiante' : 'Profesor', align: 'left', flex: 1, minWidth: 150 },
      ...columnasVariables,
      { 
        field: 'total', 
        headerName: 'Total', 
        align: 'center',
        cellSx: { fontWeight: 'bold' },
        // Componente de celda que calcula y muestra el total general, adaptándose al tipo de reporte.
        component: ({ rowData }) => {
          let totalString = '0%';
          if (tipoReporte === 'mensual') {
            const presentes = rowData.presentes;
            const diasTotales = diasHabiles.length;
            if (diasTotales > 0) {
              const porcentaje = Math.round((presentes / diasTotales) * 100);
              totalString = `${presentes}/${diasTotales} (${porcentaje}%)`;
            }
          } else { // 'lapso'
            const presentes = rowData.total_presentes_lapso;
            const diasTotales = rowData.total_dias_lapso;
            if (diasTotales > 0) {
              const porcentaje = Math.round((presentes / diasTotales) * 100);
              totalString = `${presentes}/${diasTotales} (${porcentaje}%)`;
            }
          }
          return <Typography variant="body2">{totalString}</Typography>;
        }
      },
    ];
  }, [diasHabiles, tipoReporte, vistaProfesor, handleAbrirModalDetalle]);

  // Si no hay datos, muestra un mensaje de ayuda.
  if (!data) {
    return (
      <Typography sx={{ textAlign: 'center', mt: 4, color: 'text.secondary' }}>
        Por favor, seleccione un año y una sección para generar el reporte.
      </Typography>
    );
  }

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>Estadísticas Semanales</Typography>
      <Paper sx={{ p: 2, mb: 4, display: 'flex', justifyContent: 'center' }}>
        {/* Renderiza el gráfico de barras con los datos de estadísticas semanales. */}
        <BarChart
          xAxis={[{ scaleType: 'band', data: data.estadisticasSemanales.map(s => s.semana) }]}
          series={[{ data: data.estadisticasSemanales.map(s => s.porcentaje), label: 'Asistencia' }]}
          width={600}
          height={300}
        />
      </Paper>

      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>Asistencia Detallada</Typography>
      <GenericTable
        columns={columnasReportes}
        data={data.datosDetallados}
        cellSx={{ p: 0.5, textAlign: 'center' }}
        containerProps={{ sx: { boxShadow: 'none', border: '1px solid #e0e0e0', maxWidth: '100%', overflowX: 'auto' } }}
      />

      <ModalVerDetallesDia 
        open={modalDetalleOpen}
        onClose={handleCerrarModalDetalle}
        detalle={detalleSeleccionado}
        vistaProfesor={vistaProfesor}
      />
    </Box>
  );
}

// Función de ayuda necesaria para el 'field' de las columnas dinámicas.
const toLocalDateString = (date) => {
  if (!date) return '';
  const d = new Date(date);
  // --- ¡AQUÍ ESTÁ LA CORRECCIÓN! ---
  const year = d.getUTCFullYear(); // 'Y' mayúscula.
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};