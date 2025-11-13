// app/gestion-academica/page.tsx

// Importa la instancia del cliente de Prisma para la interacción con la base de datos.
import { prisma } from '@/lib/prisma';
// Importa el componente de cliente que construirá la interfaz de usuario con los datos obtenidos aquí.
import GestionAcademica from '@/components/components/Gestion Academica/GestionAcademica';

/**
 * Componente de página para la ruta '/gestion-academica'.
 * Este es un Server Component asíncrono que se encarga de obtener todos los datos
 * necesarios para la gestión de años, secciones, materias y asignaciones.
 */
export default async function GestionAcademicaPage() {
  
  // Se utiliza `Promise.all` para ejecutar todas las consultas a la base de datos en paralelo.
  // Esto es una optimización de rendimiento clave: en lugar de hacer una consulta tras otra (en serie),
  // todas se inician simultáneamente, y el código solo continúa cuando todas han terminado.
  // El resultado es un array con los resultados de cada promesa, en el mismo orden en que se definieron.
  const [anios, secciones, materias, asignaciones, docentes, planesDeEstudio] = await Promise.all([
    
    // 1. OBTENEMOS LOS AÑOS ACADÉMICOS.
    // Se ordenan por el campo 'nivel' de forma ascendente para que aparezcan en orden (1ro, 2do, etc.).
    prisma.anios.findMany({ orderBy: { nivel: 'asc' } }),

    // 2. OBTENEMOS LAS SECCIONES.
    // Se incluyen los datos relacionados de 'anios' y 'docentes' (el docente guía).
    prisma.secciones.findMany({
      include: { anios: true, docentes: true }, 
      // Se ordenan primero por el ID del año y luego por la letra de la sección para una visualización lógica.
      orderBy: [{ anio_id: 'asc' }, { letra_seccion: 'asc' }],
    }),

    // 3. OBTENEMOS LAS MATERIAS.
    // Se ordenan alfabéticamente por nombre.
    prisma.materias.findMany({ orderBy: { nombre: 'asc' } }),

    // 4. OBTENEMOS LAS ASIGNACIONES DE CARGA ACADÉMICA EXISTENTES.
    // Esta es la consulta más compleja, ya que trae los datos de la tabla pivote 'seccion_docente_materia'
    // y toda la información relacionada para mostrarla de forma completa.
    prisma.seccion_docente_materia.findMany({
      include: {
        docentes: true, // Incluye los datos del docente asignado.
        materias: true, // Incluye los datos de la materia asignada.
        secciones: {    // Incluye los datos de la sección...
          include: {
            anios: true, // ...y dentro de la sección, los datos del año correspondiente.
          },
        },
      },
    }),

    // 5. OBTENEMOS LA LISTA DE DOCENTES.
    // Se necesitan para poblar los selectores/dropdowns en los formularios de asignación de carga.
    // Se ordenan por apellido.
    prisma.docentes.findMany({ orderBy: { apellidos: 'asc' } }),
    prisma.planes_de_estudio.findMany(),
  ]);

  // Una vez que `Promise.all` resuelve, los datos obtenidos se pasan como props
  // al componente de cliente `GestionAcademica`.
  return (
    <GestionAcademica 
      // El prefijo 'initial' es una convención común para indicar que estos son los datos
      // iniciales cargados desde el servidor. El componente cliente podría luego
      // gestionar su propio estado a partir de estos datos iniciales.
      initialAnios={anios}
      initialSecciones={secciones}
      initialMaterias={materias}
      initialAsignaciones={asignaciones}
      initialDocentes={docentes}
      initialPlanesDeEstudio={planesDeEstudio}
    />
  );
}