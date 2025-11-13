// 'use client' indica que este es un Client Component, necesario para usar hooks como useState.
'use client';

import React from 'react';
// Importa componentes de Material-UI para la maquetación y el estilo.
import { Box, Typography, Paper } from '@mui/material';
// Importa los componentes que actúan como "pestañas" de la interfaz.
import BotonesAñosSecc from './BotonesAñosSecc';
import Años from './Años/Años';
import Secciones from './Secciones/Secciones';
import Materias from './Materias/Materias';
import Asignaturas from './Asignaturas/Asignaturas';

/**
 * Componente contenedor principal para la sección de Gestión Académica.
 * Orquesta el cambio entre las diferentes sub-vistas de gestión.
 * @param {object} props - Las props del componente, recibidas desde el Server Component.
 * @param {Array} props.initialAnios - La lista inicial de años.
 * @param {Array} props.initialSecciones - La lista inicial de secciones.
 * @param {Array} props.initialMaterias - La lista inicial de materias.
 * @param {Array} props.initialAsignaciones - La lista inicial de asignaciones.
 * @param {Array} props.initialDocentes - La lista inicial de docentes.
 * @param {Array} props.initialPlanesDeEstudio - La lista inicial de planes de estudio.
 */
export default function GestionAcademica({ 
  initialAnios, 
  initialSecciones, 
  initialMaterias, 
  initialAsignaciones,
  initialDocentes,
  initialPlanesDeEstudio
}) {
  // Estado para mantener un registro de la vista (pestaña) que está actualmente activa.
  const [vistalActual, setVistaActual] = React.useState('años');

  /**
   * Función para actualizar el estado de la vista actual. Se pasa como prop al componente de botones.
   * @param {string} vista - El nombre de la nueva vista a mostrar.
   */
  const cambiarVista = (vista) => {
    setVistaActual(vista);
  };

  /**
   * Función de renderizado condicional que devuelve el componente hijo apropiado
   * basándose en la vista actual.
   * @returns {React.Component} El componente de la vista activa.
   */
  const renderizarVista = () => {
    // Se utiliza un `switch` para determinar qué componente renderizar.
    switch (vistalActual) {
      case 'años':
        // A la vista 'Años', solo le pasamos los datos de los años.
        return <Años initialData={initialAnios} />;
      case 'secciones':
        // A la vista 'Secciones', le pasamos sus datos y también las listas de años y docentes que su formulario necesita.
        return <Secciones initialData={initialSecciones} aniosDisponibles={initialAnios} docentesDisponibles={initialDocentes} />;
      case 'materias':
        return <Materias initialData={initialMaterias} aniosDisponibles={initialAnios} planesDeEstudio={initialPlanesDeEstudio} />;
      case 'asignaturas':
        // A la vista 'Asignaturas', le pasamos casi todos los datos, ya que su formulario de creación los necesita todos.
        return <Asignaturas 
                initialData={initialAsignaciones} 
                aniosDisponibles={initialAnios} 
                seccionesDisponibles={initialSecciones} 
                materiasDisponibles={initialMaterias}
                docentesDisponibles={initialDocentes}
               />;
      default:
        // Por defecto, se muestra la vista de 'Años'.
        return <Años initialData={initialAnios} />;
    }
  };
  
  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <>
      {/* Encabezado de la página. */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'start', py: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Gestión Académica</Typography>
          <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>Administra años, secciones, materias y asignaciones.</Typography>
        </Box>
      </Box>

      {/* Componente de botones de navegación (pestañas). */}
      <BotonesAñosSecc onCambiarVista={cambiarVista} vistaActiva={vistalActual} />

      {/* Contenedor principal donde se renderizará la vista activa. */}
      <Paper sx={{ p: 2, mt: 2, mr: 2, bgcolor: '#f5f5f5' }}>
        {/* Se llama a la función para inyectar el componente hijo correcto aquí. */}
        {renderizarVista()}
      </Paper>  
    </>
  );
}