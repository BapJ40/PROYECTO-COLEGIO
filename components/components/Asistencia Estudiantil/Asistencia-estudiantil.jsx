// 'use client' indica que este es un "Client Component" en Next.js.
// Esto es necesario porque utiliza hooks de React como `useState` para manejar la interactividad del usuario.
'use client';

import React from 'react';
// Importa componentes de Material-UI (MUI) para la maquetación y el estilo.
import { Box, Paper, Typography } from '@mui/material';
// Importa los componentes que actúan como "pestañas" o vistas de la interfaz.
import BotonesRegistrosAsistencias from './Botones-Registros-asistencias';
import RegistroDiario from './Registro Diario/Registro-Diario';
import RegistroMensual from './Registro Mensual/RegistroMensual';
import Reportes from './Reporte/Reportes';

/**
 * Componente contenedor principal para la sección de Asistencia Estudiantil.
 * Gestiona el cambio entre las vistas de registro diario, mensual y reportes.
 * @param {object} props - Las props del componente.
 * @param {Array} props.estudiantes - La lista completa de estudiantes.
 * @param {Array} props.asistencias - La lista completa de registros de asistencia.
 * @param {Array} props.aniosDisponibles - La lista de años para los filtros.
 * @param {Array} props.seccionesDisponibles - La lista de secciones para los filtros.
 */
export default function AsistenciaEstudiantil( { estudiantes, asistencias, aniosDisponibles, seccionesDisponibles } ) {
  // Se utiliza el hook `useState` para guardar y actualizar la vista que se está mostrando actualmente.
  // `vistalActual` es un string ('diario', 'mensual', 'reportes'). Se inicializa en 'diario'.
  const [vistalActual, setVistaActual] = React.useState('diario');

  /**
   * Función para cambiar la vista actual. Se pasa como prop al componente de botones.
   * @param {string} vista - El nombre de la nueva vista a mostrar.
   */
  const cambiarVista = (vista) => {
    setVistaActual(vista);
  };

  /**
   * Función de renderizado condicional.
   * Devuelve el componente correspondiente a la vista actual basándose en el valor de `vistalActual`.
   * @returns {React.Component} El componente de la vista activa.
   */
  const renderizarVista = () => {
    switch (vistalActual) {
      case 'diario':
        // Si la vista es 'diario', renderiza el componente RegistroDiario y le pasa todos los datos necesarios.
        return <RegistroDiario fuenteDeDatos={estudiantes} asistencias={asistencias} aniosDisponibles={aniosDisponibles} seccionesDisponibles={seccionesDisponibles} />;
      case 'mensual':
        // Si la vista es 'mensual', renderiza el componente RegistroMensual.
        return <RegistroMensual fuenteDeDatos={estudiantes} asistencias={asistencias} aniosDisponibles={aniosDisponibles} seccionesDisponibles={seccionesDisponibles} />;
      case 'reportes':
        // Si la vista es 'reportes', renderiza el componente Reportes.
        return <Reportes fuenteDeDatos={estudiantes} asistencias={asistencias} aniosDisponibles={aniosDisponibles} seccionesDisponibles={seccionesDisponibles} />;
      default:
        // Como caso por defecto, muestra el RegistroDiario.
        return <RegistroDiario fuenteDeDatos={estudiantes} asistencias={asistencias} aniosDisponibles={aniosDisponibles} seccionesDisponibles={seccionesDisponibles} />;
    }
  };
  
  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    // Se usa un fragmento de React (<>) para agrupar los elementos sin añadir un div extra al DOM.
    <>
      {/* Encabezado de la página */}
      <Box sx={{ display: 'flex', flexDirection: 'column', py: 3 }}>
        <Typography variant="h4" sx={{ margin: 0, fontWeight: 'bold' }}>
          Asistencia Estudiantil
        </Typography>
        <Typography variant="subtitle1" sx={{ margin: 0, color: 'text.secondary' }}>
          Gestiona el registro y control de asistencia de los estudiantes
        </Typography>
      </Box>

      {/* Botones de navegación entre vistas (pestañas) */}
      <Box>
        <BotonesRegistrosAsistencias 
          // `onCambiarVista` pasa la función para que el hijo pueda notificar al padre de un cambio.
          onCambiarVista={cambiarVista}
          // `vistaActiva` le dice al hijo cuál es el botón que debe resaltar como activo.
          vistaActiva={vistalActual}
        />
      </Box>

      {/* Panel de contenido principal */}
      <Paper sx={{ p: 2, mt: 2, mr: 2, bgcolor: '#f5f5f5' }}>
        {/* Se llama a la función `renderizarVista` para que inserte aquí el componente de la vista activa. */}
        {renderizarVista()}
      </Paper>
    </>
  )
}