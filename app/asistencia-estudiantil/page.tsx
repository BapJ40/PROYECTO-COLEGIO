// app/asistencia-estudiantil/page.tsx

// Importa la instancia del cliente de Prisma para realizar consultas a la base de datos desde el servidor.
import { prisma } from '@/lib/prisma';
// Importa el componente de cliente que se encargará de renderizar la interfaz de usuario.
import AsistenciaEstudiantil from '@/components/components/Asistencia Estudiantil/Asistencia-estudiantil';

/**
 * Componente de página para la ruta '/asistencia-estudiantil'.
 * Es un Server Component `async` que obtiene todos los datos necesarios
 * para la gestión de la asistencia estudiantil antes de renderizar la página.
 */
export default async function AsistenciaEstudiantilPage() {
  
  // --- OBTENCIÓN DE DATOS DEL LADO DEL SERVIDOR ---

  // 1. OBTENEMOS LOS ESTUDIANTES CON SUS RELACIONES ANIDADAS.
  // Esta es una consulta compleja y eficiente que trae toda la información contextual de cada estudiante.
  const estudiantes = await prisma.estudiantes.findMany({
    include: {
      // Por cada estudiante, incluye los datos de la sección en la que está inscrito.
      secciones: {
        include: {          
          // Dentro de la sección, incluye los datos del año académico (ej: "1er Año", nivel: 1).
          anios: true,           
          // Dentro de la sección, incluye también la carga académica (qué materias se dan en esa sección).
          seccion_docente_materia: {
            include: {
              // Y para cada una de esas cargas, trae la información completa de la materia.
              // Esto es crucial para saber qué materias cursa cada estudiante.
              materias: true 
            }
          }
        }
      }
    }
  });

   // 2. OBTENEMOS LOS REGISTROS DE ASISTENCIA CON SUS DETALLES.
  // Esta consulta obtiene el historial completo de asistencias.
  const asistencias = await prisma.asistencias_diarias.findMany({
    include: {
      // ¡CLAVE! Por cada registro de asistencia diaria, trae los registros asociados
      // de la tabla 'asistencias_detalles', que contienen la asistencia por materia.
      asistencias_detalles: { 
        include: {
          // Y para cada detalle, incluye la información de la materia correspondiente.
          // Esto permite mostrar, por ejemplo, "Matemática: Ausente".
          materias: true     
        }
      }
    }
  });

  // 3. OBTENEMOS LAS OPCIONES PARA LOS FILTROS.
  // Estas consultas obtienen los datos necesarios para poblar los menús desplegables
  // de la interfaz, permitiendo al usuario filtrar por año o sección.
  const aniosDisponibles = await prisma.anios.findMany({ orderBy: { nivel: 'asc' } });
  const seccionesDisponibles = await prisma.secciones.findMany();

  // 4. PASAMOS TODO AL COMPONENTE DE UI.
  // Una vez que todas las consultas asíncronas han finalizado, se renderiza el componente de cliente
  // `AsistenciaEstudiantil` y se le pasan todos los datos obtenidos como props.
  return (
    <AsistenciaEstudiantil 
      estudiantes={estudiantes} 
      asistencias={asistencias} // Este array ahora contiene todos los detalles necesarios por día y por materia.
      aniosDisponibles={aniosDisponibles}
      seccionesDisponibles={seccionesDisponibles}
    />
  );
}