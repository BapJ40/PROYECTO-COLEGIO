// app/asistencia-docentes/page.tsx

// Importa la instancia del cliente de Prisma para poder realizar consultas a la base de datos.
// Esta importación solo es posible en componentes que se ejecutan en el servidor.
import { prisma } from '@/lib/prisma';

// Importa el componente 'AsistenciaDocentes', que es un Client Component ('use client').
// Este componente recibirá los datos obtenidos aquí y se encargará de mostrarlos y manejar la interacción del usuario.
import AsistenciaDocentes from '@/components/components/Asistencia Docentes/Asistencia-docentes';

/**
 * Componente de página para la ruta '/asistencia-docentes'.
 * Al ser una función `async`, puede realizar operaciones asíncronas como consultas a la base de datos
 * directamente en su cuerpo antes de devolver el JSX.
 */
export default async function AsistenciaDocentesPage() {
  
  // --- OBTENCIÓN DE DATOS DEL LADO DEL SERVIDOR ---

  // 1. OBTENEMOS LA LISTA COMPLETA DE DOCENTES.
  // Se utiliza `findMany` para traer todos los registros de la tabla 'docentes'.
  const docentes = await prisma.docentes.findMany({
    // La opción `include` es muy potente: le dice a Prisma que también traiga datos relacionados.
    include: {
      // Por cada docente, incluye los registros de la tabla intermedia 'seccion_docente_materia'.
      seccion_docente_materia: {
        include: {
          // Y por cada uno de esos registros, incluye los datos completos de la materia asociada.
          materias: true, // Esto es útil para saber qué materias imparte cada docente.
        },
      },
    },
  });

  // 2. OBTENEMOS TODOS LOS REGISTROS DE ASISTENCIA DIARIA.
  // Esta consulta trae el historial completo de asistencias que se ha registrado en el sistema.
  const asistencias = await prisma.asistencias_diarias.findMany({
    include: {
      // Por cada registro de asistencia diaria...
      asistencias_detalles: {
        include: {
          // ...incluye los detalles por materia y los datos de esa materia.
          materias: true,
        },
      },
    },
  });

  // 3. OBTENEMOS LAS OPCIONES PARA POSIBLES FILTROS.
  // Aunque la vista de docentes no los use directamente, es una buena práctica cargar
  // estos datos aquí por si se decide añadir filtros en el futuro sin tener que cambiar la lógica de carga.
  
  // Obtiene todos los años académicos, ordenados por nivel.
  const aniosDisponibles = await prisma.anios.findMany({ orderBy: { nivel: 'asc' } });
  
  // Obtiene todas las secciones disponibles.
  const seccionesDisponibles = await prisma.secciones.findMany();

  // 4. RENDERIZADO DEL COMPONENTE DE UI.
  // Una vez que todas las consultas a la base de datos se han completado,
  // se renderiza el componente cliente `AsistenciaDocentes`.
  return (
    <AsistenciaDocentes 
      // Los datos obtenidos del servidor se pasan como props al componente cliente.
      // Next.js se encarga de serializar estos datos y enviarlos al navegador.
      docentes={docentes} 
      asistencias={asistencias}
      aniosDisponibles={aniosDisponibles}
      seccionesDisponibles={seccionesDisponibles}
    />
  );
}