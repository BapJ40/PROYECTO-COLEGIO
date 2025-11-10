// app/gestion-docentes/page.tsx

// Importa la instancia del cliente de Prisma para poder realizar consultas a la base de datos.
import { prisma } from '@/lib/prisma';
// Importa el componente de cliente que se encargará de mostrar la interfaz de usuario.
import GestionDocentes from '@/components/components/Gestion Docentes/Gestion-docentes';

/**
 * Componente de página para la ruta '/gestion-docentes'.
 * Como Server Component asíncrono, obtiene todos los datos necesarios
 * del servidor antes de enviar la página al cliente.
 */
export default async function GestionDocentesPage() {
  
  // Consulta principal para obtener todos los docentes.
  // NOTA DE OPTIMIZACIÓN: Las cuatro consultas en este archivo son independientes y podrían
  // ejecutarse en paralelo usando `Promise.all` para una carga de página más rápida,
  // como se hizo en la página de Gestión Académica.

  const losDocentes = await prisma.docentes.findMany({
    // --- ESTA ES LA MODIFICACIÓN CLAVE ---
    // La cláusula `include` le dice a Prisma que traiga datos de tablas relacionadas.
    include: {
      // Pide incluir los registros de la tabla intermedia 'seccion_docente_materia'
      // que están asociados con cada docente. El nombre 'seccion_docente_materia'
      // debe coincidir EXACTAMENTE con el nombre de la relación en tu schema.prisma.
      seccion_docente_materia: {
        // Dentro de esa relación, anidamos otro 'include'.
        include: {
          // Por cada asignación, también queremos los datos completos de la materia.
          // Esto nos permite mostrar fácilmente qué materias imparte cada docente.
          materias: true
        }
      }
    }
  });

  // Obtiene todos los años disponibles. Útil para filtros o formularios.
  const aniosDisponibles = await prisma.anios.findMany();

  // Obtiene todas las secciones disponibles.
  const seccionesDisponibles = await prisma.secciones.findMany();

  // Obtiene todas las materias disponibles. Necesario para los formularios de asignación de carga académica.
  const materiasDisponibles = await prisma.materias.findMany();

  // Una vez que todas las consultas se han completado...
  // ...se renderiza el componente de cliente `GestionDocentes` y se le pasan los datos.
  return (
    <GestionDocentes
      // `datosIniciales` contiene la lista de docentes con su carga académica ya incluida.
      datosIniciales={losDocentes}
      // Se pasan las listas de años, secciones y materias para que el componente
      // cliente pueda usarlas en menús desplegables, modales, etc.
      aniosDisponibles={aniosDisponibles}
      seccionesDisponibles={seccionesDisponibles}
      materiasDisponibles={materiasDisponibles}
    />
  );
}