import React from 'react';
import { Box, Typography } from '@mui/material';
import TablaReportes from './TablaReportes';
import BotonesReportes from './BotonesReportes';
// Importa funciones de 'date-fns' para cálculos complejos de fechas.
import { getMonth, isWeekend, getWeek, eachDayOfInterval } from 'date-fns';
// Importa la función de utilidad para generar el PDF.
import { generarReportePDF } from '@/lib/reportes';

// Opciones estáticas para el selector de lapso.
const lapsoOptions = [
  { value: '1', label: '1er Lapso' },
  { value: '2', label: '2do Lapso' },
  { value: '3', label: '3er Lapso' },
];

/**
 * Función de ayuda para obtener las fechas de inicio y fin de un lapso escolar.
 * @param {string} lapso - El número del lapso ('1', '2', o '3').
 * @returns {object|null} Un objeto con las propiedades `start` y `end` (fechas), o null.
 */
const getRangoFechasLapso = (lapso) => {
  const anioActual = new Date().getFullYear();
  switch (String(lapso)) {
    case '1': return { start: new Date(anioActual, 8, 15), end: new Date(anioActual, 11, 15) };
    case '2': return { start: new Date(anioActual + 1, 0, 7), end: new Date(anioActual + 1, 2, 31) };
    case '3': return { start: new Date(anioActual + 1, 3, 1), end: new Date(anioActual + 1, 6, 15) };
    default: return null;
  }
};

// Función de ayuda para formatear fechas a 'YYYY-MM-DD' en UTC.
const toLocalDateString = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Componente principal para la página de generación de reportes.
 */
export default function Reportes( { fuenteDeDatos, asistencias, aniosDisponibles, seccionesDisponibles, vistaProfesor = false } ) {
  // --- GESTIÓN DE ESTADO DE FILTROS ---
  const [año, setAño] = React.useState('');
  const [seccion, setSeccion] = React.useState('');
  const [fechaMensual, setFechaMensual] = React.useState(new Date());
  const [lapsoSeleccionado, setLapsoSeleccionado] = React.useState('1');
  const [tipoReporte, setTipoReporte] = React.useState('mensual');

  

  // --- LÓGICA MEMORIZADA PARA FILTROS EN CASCADA ---
  const anioOptions = React.useMemo(() => { if (!aniosDisponibles) return []; return aniosDisponibles.map(a => ({ value: a.id_anio, label: a.nombre })); }, [aniosDisponibles]);
  const seccionOptions = React.useMemo(() => { if (!año || !seccionesDisponibles) return []; return seccionesDisponibles.filter(s => s.anio_id === año).map(s => ({ value: s.id_seccion, label: `Sección ${s.letra_seccion}` })); }, [año, seccionesDisponibles]);
  const handleAnioChange = (nuevoAnioId) => {
    setAño(nuevoAnioId);
    // La misma lógica que en GestionEstudiantes
    const seccionesDeEseAnio = seccionesDisponibles.filter(
    seccion => seccion.anio_id === nuevoAnioId
    );
    if (seccionesDeEseAnio.length > 0) {
    setSeccion(seccionesDeEseAnio[0].id_seccion);
    } else {
    setSeccion('');
    }
  };

  // --- PRE-PROCESAMIENTO MEMORIZADO DE ASISTENCIAS ---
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

  // --- CÁLCULO MEMORIZADO PRINCIPAL PARA LOS DATOS DEL REPORTE ---
  // Este `useMemo` es el motor del componente. Recalcula todos los datos del reporte
  // solo si cambia alguno de los filtros o los datos fuente.
  const reporteData = React.useMemo(() => {
    // 1. Validar que los filtros necesarios estén seleccionados.
    const filtrosListos = vistaProfesor ? true : seccion;
    if (!filtrosListos) return null;

    // 2. Determinar el rango de fechas basado en el tipo de reporte.
    let rango;  
    if (tipoReporte === 'mensual') {
      rango = { start: new Date(fechaMensual.getFullYear(), fechaMensual.getMonth(), 1), end: new Date(fechaMensual.getFullYear(), fechaMensual.getMonth() + 1, 0) };
    } else {
      rango = getRangoFechasLapso(lapsoSeleccionado);
    }
    if (!rango) return null;

    // 3. Filtrar las personas (estudiantes/docentes) que se incluirán en el reporte.
    const personasParaReporte = vistaProfesor ? fuenteDeDatos : fuenteDeDatos.filter(e => e.seccion_actual_id === seccion);
    if (personasParaReporte.length === 0) return null;
    
    // 4. Calcular los días hábiles dentro del rango.
    const diasHabiles = eachDayOfInterval(rango).filter(dia => !isWeekend(dia));
    
    // 5. Calcular estadísticas agregadas (ej: porcentaje de asistencia por semana).
    const asistenciasPorSemana = {};
    diasHabiles.forEach(dia => {
      const semana = getWeek(dia, { weekStartsOn: 1 });
      if (!asistenciasPorSemana[semana]) asistenciasPorSemana[semana] = { presentes: 0, total: 0 };
      const fechaKey = toLocalDateString(dia);
      asistenciasPorSemana[semana].total += personasParaReporte.length;
      personasParaReporte.forEach(est => {
        const asistenciaDelDia = asistenciasMapeadas[est.cedula]?.[fechaKey];
        if (asistenciaDelDia && (asistenciaDelDia.status === 'P' || asistenciaDelDia.status === 'T')) {
          asistenciasPorSemana[semana].presentes++;
        }
      });
    });
    const estadisticasSemanales = Object.keys(asistenciasPorSemana).map((semanaNum, index) => ({
      semana: `Semana ${index + 1}`,
      porcentaje: asistenciasPorSemana[semanaNum].total > 0 ? Math.round((asistenciasPorSemana[semanaNum].presentes / asistenciasPorSemana[semanaNum].total) * 100) : 0
    }));

    // 6. Construir los datos detallados para la tabla, adaptándose al tipo de reporte.
    let datosDetallados;
    if (tipoReporte === 'mensual') {
      datosDetallados = personasParaReporte.map(persona => {
        let fila = { id: persona.cedula, nombre: `${persona.nombre} ${persona.apellidos}`, ...persona, presentes: 0 };
        diasHabiles.forEach(dia => {
            const fechaKey = toLocalDateString(dia);
            const asistenciaDelDia = asistenciasMapeadas[persona.cedula]?.[fechaKey];
            fila[fechaKey] = asistenciaDelDia || { status: 'A', observacion: 'Sin registro' };
            if (asistenciaDelDia && (asistenciaDelDia.status === 'P' || asistenciaDelDia.status === 'T')) {
                fila.presentes++;
            }
        });
        return fila;
      });
    } else { // 'lapso'
      datosDetallados = personasParaReporte.map(persona => {
        let fila = { id: persona.cedula, nombre: `${persona.nombre} ${persona.apellidos}`, ...persona, total_presentes_lapso: 0, total_dias_lapso: 0 };
        const asistenciasPorMes = {};
        diasHabiles.forEach(dia => {
            const mes = getMonth(dia);
            if (!asistenciasPorMes[mes]) asistenciasPorMes[mes] = { presentes: 0, totalDias: 0 };
            asistenciasPorMes[mes].totalDias++;
            fila.total_dias_lapso++;
            const fechaKey = toLocalDateString(dia);
            const asistenciaDelDia = asistenciasMapeadas[persona.cedula]?.[fechaKey];
            if (asistenciaDelDia && (asistenciaDelDia.status === 'P' || asistenciaDelDia.status === 'T')) {
              asistenciasPorMes[mes].presentes++;
              fila.total_presentes_lapso++;
            }
        });
        for (const mes in asistenciasPorMes) {
            fila[`mes_${mes}`] = asistenciasPorMes[mes];
        }
        return fila;
      });
    }

    // 7. Devolver un objeto que contiene todos los datos procesados.
    return { estadisticasSemanales, datosDetallados, diasHabiles, tipoReporte };

  }, [año, seccion, tipoReporte, fechaMensual, lapsoSeleccionado, fuenteDeDatos, asistenciasMapeadas, vistaProfesor]);

  // --- MANEJADOR DE EVENTO PARA GENERAR EL PDF ---
  const handleGenerarReporte = () => {
    // Se recopila información contextual para pasarla al generador de PDF.
    const anioSeleccionadoObj = anioOptions.find(opt => opt.value === año);
    const seccionSeleccionadaObj = seccionOptions.find(opt => opt.value === seccion);
    const anioLabel = anioSeleccionadoObj ? anioSeleccionadoObj.label : '';
    const seccionLabel = seccionSeleccionadaObj ? seccionSeleccionadaObj.label : '';
    const lapsoLabel = lapsoOptions.find(opt => opt.value === lapsoSeleccionado)?.label || '';    
    const infoPeriodo = {
      tipo: tipoReporte,
      fecha: tipoReporte === 'mensual' ? fechaMensual : null,
      lapso: tipoReporte === 'lapso' ? { id: lapsoSeleccionado, label: lapsoLabel } : null,
    };
    // Se llama a la función de utilidad con todos los datos necesarios.
    generarReportePDF(reporteData, infoPeriodo, anioLabel, seccionLabel);
  };

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', py: 3 }}>
        <Typography variant="h4" sx={{ margin: 0, fontWeight: 'bold' }}>Reportes de Asistencia</Typography>
        <Typography variant="subtitle1" sx={{ margin: 0, color: 'text.secondary' }}>Genera y descarga reportes detallados de asistencia.</Typography>
      </Box>

      <BotonesReportes
        año={año}
        seccion={seccion}
        tipoReporte={tipoReporte}
        fechaMensual={fechaMensual}
        lapso={lapsoSeleccionado}
        lapsoOptions={lapsoOptions}
        onAñoChange={handleAnioChange}
        onSeccionChange={setSeccion}
        onTipoReporteChange={setTipoReporte}
        onFechaMensualChange={setFechaMensual}
        onLapsoChange={setLapsoSeleccionado}
        añoOptions={anioOptions}
        seccionOptions={seccionOptions}
        vistaProfesor={vistaProfesor}
        onGenerarReporte={handleGenerarReporte}
        reporteDeshabilitado={!reporteData} // El botón se deshabilita si no hay datos para reportar.
      />
      
      {/* Se pasa el objeto de datos procesados completo a la tabla. */}
      <TablaReportes data={reporteData} diasHabiles={reporteData?.diasHabiles} tipoReporte={tipoReporte} vistaProfesor={vistaProfesor} />
    </>
  );
}