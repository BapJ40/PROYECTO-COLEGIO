// app/gestion-estudiantes/page.tsx

// Importa la instancia del cliente de Prisma para la comunicación con la base de datos.
import { prisma } from '@/lib/prisma';
// Importa el componente de cliente que se encargará de renderizar la UI y manejar la interacción.
import GestionEstudiantes from '@/components/components/Gestion Estudiantes/Gestion-estudiantes';

/**
 * Componente de página para la ruta '/gestion-estudiantes'.
 * Este Server Component asíncrono se ejecuta en el servidor para obtener todos los
 * datos necesarios antes de renderizar la página.
 */
export default async function GestionEstudiantesPage() {

  // NOTA DE OPTIMIZACIÓN: Las tres consultas a continuación son independientes entre sí.
  // Para mejorar el tiempo de carga de la página, podrían ejecutarse en paralelo
  // utilizando `Promise.all`, como se hizo en la página de Gestión Académica.

  // 1. OBTENEMOS LOS ESTUDIANTES CON SUS RELACIONES.
  // Se utiliza `findMany` para obtener todos los registros de la tabla de estudiantes.
  const estudiantes = await prisma.estudiantes.findMany({
    include: {
      // Por cada estudiante, se incluye la información de la sección a la que está asignado.
      secciones: {
        include: {
          // Y dentro de la información de la sección, se incluye también la del año académico correspondiente.
          // Esto permite mostrar "Juan Pérez - 1er Año, Sección A" sin necesidad de consultas adicionales.
          anios: true
        }
      }
    }
  });

  // 2. OBTENEMOS TODOS LOS AÑOS DISPONIBLES.
  // Esta lista se usará probablemente para poblar un menú desplegable en el formulario de edición/creación.
  const anios = await prisma.anios.findMany({
    orderBy: { nivel: 'asc' } // Se ordenan por nivel para que aparezcan en el orden correcto (1, 2, 3...).
  });

  // 3. OBTENEMOS TODAS LAS SECCIONES DISPONIBLES.
  // Similar a los años, esta lista es para los componentes de la UI que necesiten mostrar todas las secciones.
  const secciones = await prisma.secciones.findMany();

  // 4. PASAMOS TODO COMO PROPS AL COMPONENTE DE LA UI.
  // Una vez que todas las consultas han finalizado, se renderiza el componente de cliente
  // y se le entregan los datos obtenidos del servidor.
  return (
    <GestionEstudiantes 
      // `datosIniciales` contiene la lista completa de estudiantes con su información de sección y año.
      datosIniciales={estudiantes} 
      // Se pasan las listas de años y secciones para que el componente cliente las pueda utilizar.
      aniosDisponibles={anios}
      seccionesDisponibles={secciones}
    />
  );
}