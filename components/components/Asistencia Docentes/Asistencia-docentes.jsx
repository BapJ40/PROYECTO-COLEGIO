'use client';
// Esta directiva es específica de Next.js 13+ y marca este componente como un "Client Component".
// Esto significa que el código se ejecutará en el navegador del usuario, permitiendo el uso de 
// hooks de React como `useState` y la interactividad del lado del cliente.

import React from 'react'; // Importa la biblioteca principal de React.

// Importa componentes de la biblioteca de interfaz de usuario Material-UI (MUI).
import { Box, Paper, Typography } from '@mui/material'; 

// Importa componentes personalizados que forman parte de la aplicación.
// Estos componentes probablemente manejan la lógica y la presentación de las diferentes vistas de asistencia.
import BotonesRegistrosAsistencias from '../Asistencia Estudiantil/Botones-Registros-asistencias';
import RegistroDiario from '../Asistencia Estudiantil/Registro Diario/Registro-Diario';
import RegistroMensual from '../Asistencia Estudiantil/Registro Mensual/RegistroMensual';
import Reportes from '../Asistencia Estudiantil/Reporte/Reportes';


// Definición del componente funcional `AsistenciaDocentes`.
// Este componente recibe como "props" (propiedades) la lista de docentes, sus asistencias, 
// los años y secciones disponibles, aunque estos dos últimos no se usan directamente aquí.
const AsistenciaDocentes = ({ docentes, asistencias, aniosDisponibles, seccionesDisponibles}) => {
    
    // Se utiliza el hook `useState` de React para manejar el estado de la vista actual.
    // `vistalActual` almacena el nombre de la vista que se debe mostrar ('diario', 'mensual', 'reportes').
    // `setVistaActual` es la función que se utiliza para actualizar este estado.
    // El valor inicial es 'diario'.
    const [vistalActual, setVistaActual] = React.useState('diario');
    
    // Función para cambiar la vista actual.
    // Recibe como parámetro la nueva vista ('diario', 'mensual', etc.) y actualiza el estado.
    const cambiarVista = (vista) => {
        setVistaActual(vista);
    };
    
    // Función que decide qué componente renderizar (mostrar) basado en el valor del estado `vistalActual`.
    // Utiliza una estructura `switch` para devolver el componente correspondiente.
    const renderizarVista = () => {
        switch (vistalActual) {
          case 'diario':
            // Si la vista es 'diario', muestra el componente `RegistroDiario`.
            // Le pasa las props necesarias, incluyendo los datos de los docentes y sus asistencias.
            return <RegistroDiario vistaProfesor={true} fuenteDeDatos={docentes} asistencias={asistencias} />;
          case 'mensual':
            // Si la vista es 'mensual', muestra el componente `RegistroMensual`.
            return <RegistroMensual vistaProfesor={true} fuenteDeDatos={docentes} asistencias={asistencias} />;
          case 'reportes':
            // Si la vista es 'reportes', muestra el componente `Reportes`.
            return <Reportes vistaProfesor={true} fuenteDeDatos={docentes} asistencias={asistencias} />;
          default:
            // Si `vistalActual` no coincide con ninguna de las opciones anteriores, 
            // muestra el componente `RegistroDiario` por defecto.
            return <RegistroDiario vistaProfesor={true} fuenteDeDatos={docentes} asistencias={asistencias} />;
        }
    };
      
    // El JSX que define la estructura visual del componente.
    // Utiliza un fragmento de React (<>) para agrupar múltiples elementos sin añadir un nodo extra al DOM.
    return (
        <>
          {/* Encabezado de la página */}
          {/* `Box` es un componente de MUI usado para crear contenedores y aplicar estilos. */}
          <Box sx={{ display: 'flex', flexDirection: 'column', py: 3 }}>
            {/* `Typography` es el componente de MUI para renderizar texto con estilos predefinidos. */}
            <Typography variant="h4" sx={{ margin: 0, fontWeight: 'bold' }}>
              Asistencia Docentes
            </Typography>
            <Typography variant="subtitle1" sx={{ margin: 0, color: 'text.secondary' }}>
              Gestiona el registro y control de asistencia de los Docentes
            </Typography>
          </Box>

          {/* Contenedor para los botones de cambio de vista */}
          <Box>
            {/* Renderiza el componente que contiene los botones para cambiar entre vistas. */}
            {/* `onCambiarVista` es una prop que pasa la función `cambiarVista` al componente hijo. */}
            {/* `vistaActiva` le indica al componente hijo cuál es la vista actualmente seleccionada para que pueda resaltarla visualmente. */}
            <BotonesRegistrosAsistencias 
              onCambiarVista={cambiarVista}
              vistaActiva={vistalActual}
            />
          </Box>
    
          {/* Panel principal donde se muestra el contenido de la vista seleccionada */}
          {/* `Paper` es un componente de MUI que crea una superficie con una ligera elevación, similar a una hoja de papel. */}
          <Paper sx={{ p: 2, mt: 2, mr: 2, bgcolor: '#f5f5f5' }}>
            {/* Llama a la función `renderizarVista()` para mostrar el componente de la vista actual (`RegistroDiario`, `RegistroMensual` o `Reportes`). */}
            {renderizarVista()}
          </Paper>
        </>
    )
}

// Exporta el componente `AsistenciaDocentes` para que pueda ser utilizado en otras partes de la aplicación.
export default AsistenciaDocentes;