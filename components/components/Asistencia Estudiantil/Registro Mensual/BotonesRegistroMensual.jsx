import React from 'react';
// Importa el componente Box de Material-UI para el layout.
import Box from '@mui/material/Box';
// Importa los componentes de selección reutilizables.
import DropdownSelector from '../../Componente generico/BotonGrado';
import SelectorMesAno from './BotonMesAno';

// Ya no es necesario importar opciones estáticas, todas se reciben por props.

/**
 * Componente de barra de herramientas para filtros de la vista de Registro Mensual.
 * Es un componente de presentación (sin estado propio) que depende totalmente de las props.
 * 
 * @param {object} props - Las props del componente.
 * @param {string} props.año - Valor del año seleccionado.
 * @param {string} props.seccion - Valor de la sección seleccionada.
 * @param {string} props.materia - Valor de la materia seleccionada.
 * @param {Date} props.fecha - La fecha actual/mes seleccionado.
 * @param {Function} props.onAñoChange - Callback para actualizar el año en el padre.
 * @param {Function} props.onSeccionChange - Callback para actualizar la sección en el padre.
 * @param {Function} props.onMateriaChange - Callback para actualizar la materia en el padre.
 * @param {Function} props.onFechaChange - Callback para actualizar la fecha/mes en el padre.
 * @param {Array} props.añoOptions - Opciones de años a mostrar.
 * @param {Array} props.seccionOptions - Opciones de secciones a mostrar.
 * @param {Array} props.materiaOptions - Opciones de materias a mostrar.
 */
export default function BotonesRegistroMensual({
  año, seccion, materia, fecha,
  onAñoChange, onSeccionChange, onMateriaChange, onFechaChange,
  añoOptions, seccionOptions, materiaOptions
}) {
  // ¡No hay estados locales (`useState`)! Todos los valores y cambios se gestionan en el componente padre.

  return (
    // El contenedor principal usa Flexbox.
    // `justifyContent: 'space-between'` distribuye el espacio de manera uniforme.
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      
      {/* Selector de Año */}
      <DropdownSelector
        label="Año"
        options={añoOptions} // Utiliza las opciones calculadas y pasadas desde el padre.
        value={año}
        // Al cambiar, invoca la función `onAñoChange` del padre con el nuevo valor.
        onChange={(e) => onAñoChange(e.target.value)}
      />

      {/* Selector de Sección */}
      <DropdownSelector
        label="Sección"
        options={seccionOptions} // Utiliza las opciones calculadas y pasadas desde el padre.
        value={seccion}
        onChange={(e) => onSeccionChange(e.target.value)}
      />

      {/* Selector de Materia */}
      <DropdownSelector
        label="Materia"
        options={materiaOptions} // Utiliza las opciones dinámicas del padre.
        value={materia}
        onChange={(e) => onMateriaChange(e.target.value)}
        // Se deshabilita el selector si no hay opciones de materias disponibles (ej: no se ha seleccionado una sección).
        disabled={materiaOptions.length === 0}
      />

      {/* Selector de Mes/Año */}
      <SelectorMesAno 
        fechaActual={fecha} 
        onFechaChange={onFechaChange} // Llama a la función del padre para actualizar la fecha.
      />
    </Box>
  );
}