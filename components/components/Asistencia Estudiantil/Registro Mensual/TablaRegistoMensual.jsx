import React from 'react';
// Importa componentes de Material-UI para la estructura.
import { Typography, Paper } from '@mui/material';
// Importa funciones de la librería 'date-fns' para cálculos de fechas.
import { getDaysInMonth, isWeekend } from 'date-fns';
// Importa el componente de tabla base y el componente de celda personalizado.
import GenericTable from '../../Componente generico/TablaBase';
import CeldaAsistenciaEditable from './CeldaAsistenciaEditable';

/**
 * Componente que renderiza la tabla para la vista de registro mensual.
 * Es un componente de presentación que genera sus columnas dinámicamente.
 * @param {object} props - Las props del componente.
 * @param {Date} props.fechaSeleccionada - El mes y año que se va a renderizar.
 * @param {Array} props.fuenteDeDatos - Los datos de los estudiantes/docentes para las filas.
 * @param {boolean} props.vistaProfesor - Flag para adaptar la tabla.
 * @param {Function} props.onCeldaClick - Callback que se ejecuta al hacer clic en una celda de asistencia.
 * @param {Function} props.onVerDetalleClick - Callback que se ejecuta al hacer clic para ver detalles de una celda de asistencia.
 */
export default function TablaRegistroMensual({ fechaSeleccionada, fuenteDeDatos, vistaProfesor, onCeldaClick, onVerDetalleClick }) {

  // --- GENERACIÓN DE COLUMNAS CON useMemo (OPTIMIZACIÓN) ---
  // `useMemo` es crucial aquí. Evita que toda la lógica de cálculo de columnas se ejecute en cada renderizado.
  // Solo se recalculará si una de sus dependencias (`fechaSeleccionada`, `vistaProfesor`, `onCeldaClick`) cambia.
  const columnas = React.useMemo(() => {
    // Si no hay fecha, no se pueden generar columnas; se devuelve un array vacío.
    if (!fechaSeleccionada) return [];

    // Define las columnas fijas que siempre aparecerán al principio de la tabla.
    const columnasFijas = [
      { 
        field: 'nombre', 
        headerName: vistaProfesor ? 'Docente' : 'Estudiante', 
        align: 'center', 
        cellSx: { fontWeight: 'bold', minWidth: '150px' },
        // Se usa un componente de celda personalizado para formatear el nombre.
        component: ({ rowData }) => {
          // Se extrae el primer nombre y el primer apellido para una vista más compacta.
          // El `|| ''` evita errores si `nombre` o `apellidos` son nulos o indefinidos.
          const nombre = (rowData.nombre || '').split(' ')[0];
          const apellido = (rowData.apellidos || '').split(' ')[0];
          return `${nombre} ${apellido}`;
        }
      },
    ];

    // 1. Se calculan los días hábiles (lunes a viernes) del mes seleccionado.
    const diasHabiles = [];
    for (let i = 1; i <= getDaysInMonth(fechaSeleccionada); i++) {
        const dia = new Date(fechaSeleccionada.getFullYear(), fechaSeleccionada.getMonth(), i);
        if (!isWeekend(dia)) diasHabiles.push(i); // Solo se añaden los días que no son fin de semana.
    }
    
    // Se generan las columnas dinámicas, una por cada día hábil.
    const columnasDinamicas = diasHabiles.map((dia) => {
    const fieldName = `dia_${dia}`; 

    return {
    field: fieldName,
    headerName: dia.toString(),
    align: 'center',
    width: 40,
    // 'component' recibe 'value' y 'rowIndex' de GenericTable
    component: ({ value, rowIndex }) => {
          const tieneDetalles = value?.asistencias_detalles?.length > 0;
          
          // --- ¡LÓGICA 'onClick' MEJORADA! ---
          const handleClick = (event) => {
            // Si hay una función para 'ver detalles', la llamamos.
            if (onVerDetalleClick) {
              onVerDetalleClick(value, rowIndex, dia);
            } 
            // Si no, si hay una función para 'editar' (abrir menú), la llamamos.
            else if (onCeldaClick) {
              onCeldaClick(event, rowIndex, fieldName);
            }
          };

          return (
            <CeldaAsistenciaEditable
              asistencia={value}
              // La celda es "clicable" si CUALQUIERA de las dos funciones existe.
              onClick={onCeldaClick || onVerDetalleClick ? handleClick : undefined}
            />
          );
        },
      };
    });

    // Se define la columna final que calculará el total de asistencias.
    const columnaTotal = {
      field: 'total',
      headerName: 'Total Asistencias',
      align: 'center',
      minWidth: 120,
      component: ({ rowData }) => {
        // Para cada fila, se calcula el total.
        // Se filtran los días hábiles y se cuentan solo aquellos cuyo estado es 'P' (Presente) o 'T' (Tarde).
        const totalAsistencias = diasHabiles.filter(dia => {
          const status = rowData[`dia_${dia}`]?.status; // Optional chaining `?.` por si el dato no existe.
          return status === 'P' || status === 'T';
        }).length;
        
        // Se muestra el total en formato "X/Y".
        return <Typography variant="body2">{`${totalAsistencias}/${diasHabiles.length}`}</Typography>;
      }
    };

    // Se combinan todas las partes para formar el array final de columnas.
    return [
      ...columnasFijas,
      ...columnasDinamicas,
      columnaTotal,
    ];
  }, [fechaSeleccionada, vistaProfesor, onCeldaClick, onVerDetalleClick]); 

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      <GenericTable
        columns={columnas}
        data={fuenteDeDatos}
        // Estilos que se aplican a cada celda (<td>) de la tabla.
        cellSx={{ p: 0, borderBottom: '1px solid #b1b1b1ff', height: '50px' }}
        // Props que se aplican al contenedor de la tabla (en este caso, un Paper de MUI).
        // `overflowX: 'auto'` es clave para que la tabla sea desplazable horizontalmente en pantallas pequeñas.
        containerProps={{ component: Paper, elevation: 0, sx: { border: '1px solid #e0e0e0', maxWidth: '100%', overflowX: 'auto' } }}
      />
    </>
  );
}