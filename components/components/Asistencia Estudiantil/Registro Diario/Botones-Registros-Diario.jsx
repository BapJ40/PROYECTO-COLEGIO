// Importa la biblioteca principal de React.
import React from 'react';
// Importa el componente Box de Material-UI para el layout.
import Box from '@mui/material/Box';
// Importa el componente Button de Material-UI.
import { Button, TextField } from '@mui/material';

// --- Importaciones de Componentes Genéricos Personalizados ---
import BotonFecha from '../../Componente generico/Boton-Fecha';
import DropdownSelector from '../../Componente generico/BotonGrado';
import SelectorMesAno from '../Registro Mensual/BotonMesAno';

/**
 * Componente de barra de herramientas para filtros de registros de asistencia.
 * Es un componente "controlado", lo que significa que su estado (valores de los filtros)
 * es gestionado por un componente padre.
 * 
 * @param {object} props - Las props del componente.
 * @param {string} props.año - Valor actual del filtro de año.
 * @param {string} props.seccion - Valor actual del filtro de sección.
 * @param {string} props.busqueda - Valor actual del término de búsqueda.
 * @param {Function} props.onAñoChange - Callback que se ejecuta cuando cambia el año.
 * @param {Function} props.onSeccionChange - Callback que se ejecuta cuando cambia la sección.
 * @param {Function} props.onBusquedaChange - Callback que se ejecuta cuando cambia el texto de búsqueda.
 * @param {Array} props.añoOptions - Opciones para el dropdown de año.
 * @param {Array} props.seccionOptions - Opciones para el dropdown de sección.
 * @param {boolean} [props.vistaProfesor=false] - Flag para adaptar la UI a la vista de profesor.
 * @param {boolean} props.registroDiario - Flag para mostrar los controles del registro diario.
 * @param {boolean} props.registroMensual - Flag para mostrar los controles del registro mensual.
 * @param {Date} props.fecha - La fecha actual seleccionada.
 * @param {Function} props.onFechaChange - Callback que se ejecuta cuando cambia la fecha.
 * @param {Function} props.onMarcarTodosPresente - Callback para el botón "Marcar Todos".
 * @param {boolean} [props.filtrosActivos=false] - Flag que indica si hay filtros aplicados.
 */
export default function BotonesRegistros({
  año, seccion, busqueda,
  onAñoChange, onSeccionChange, onBusquedaChange,
  añoOptions, seccionOptions, vistaProfesor = false,
  registroDiario, registroMensual, fecha, onFechaChange,
  onMarcarTodosPresente, filtrosActivos = false
}) {

  return (
    // El contenedor principal usa Flexbox.
    // `justifyContent: 'space-between'` es clave: empuja los elementos hijos hacia los extremos,
    // colocando el primer grupo de filtros a la izquierda y el último a la derecha.
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 1 }}>

      {/* --- RENDERIZADO CONDICIONAL DE FILTROS --- */}

      {/* Muestra el selector de fecha solo si la prop `registroDiario` es true. */}
      {registroDiario && (
        <BotonFecha fecha={fecha} onFechaChange={onFechaChange} />
      )}
      
      {/* Muestra el selector de mes/año solo si la prop `registroMensual` es true. */}
      {registroMensual && (
        <SelectorMesAno fechaActual={fecha} onFechaChange={onFechaChange} />
      )}

      {/* Muestra el dropdown de Año solo si NO es la vista de profesor. */}
      {!vistaProfesor && (
        <DropdownSelector
          label="Año"
          options={añoOptions}
          value={año}
          onChange={(e) => onAñoChange(e.target.value)} // Llama a la función del padre con el nuevo valor.
        />
      )}

      {/* Muestra el dropdown de Sección solo si NO es la vista de profesor. */}
      {!vistaProfesor && (
        <DropdownSelector
          label="Sección"
          options={seccionOptions}
          // Una buena práctica de UX: el selector de sección se deshabilita si no se ha seleccionado un año.
          disabled={!año} 
          value={seccion}
          onChange={(e) => onSeccionChange(e.target.value)}
        />
      )}
      
      {/* Muestra la barra de búsqueda solo en la vista de registro diario. */}
      {registroDiario && (
        <TextField 
          label={vistaProfesor ? "Buscar Docente" : "Buscar Estudiante"}
          placeholder="Buscar por nombre o cédula..."
          variant="outlined"
          size="medium" // Para que tenga una altura similar a los selectores
          value={"" || busqueda} // Asegura que el valor nunca sea undefined
          onChange={onBusquedaChange}
          sx={{ width: '300px' }}
        />
      )}

      {/* Muestra el botón "Marcar Todos" solo si es registro diario Y si hay filtros activos. */}
      {/* Esto evita que el botón aparezca cuando no hay estudiantes en la lista para marcar. */}
      {registroDiario && filtrosActivos && (
        <Button 
          variant="outlined" 
          onClick={onMarcarTodosPresente} // Al hacer clic, llama a la función proporcionada por el padre.
          sx={{ minHeight: '55px' }} // Limita la altura para que coincida con otros controles.
        >
          Marcar Todos como Presente
        </Button>
      )}
      
    </Box>
  );
}