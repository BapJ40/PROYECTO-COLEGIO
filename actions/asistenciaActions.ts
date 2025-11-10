// actions/asistenciaActions.ts (ARCHIVO COMPLETO CON AMBAS FUNCIONES)

// Directiva que marca este archivo para que sus funciones se ejecuten como Server Actions de Next.js.
// Esto permite llamar a estas funciones de forma segura desde componentes del cliente.
'use server';

// Importa la instancia del cliente de Prisma para interactuar con la base de datos.
import { prisma } from '@/lib/prisma';
// Importa la función para revalidar el caché de una ruta de Next.js y mostrar datos actualizados.
import { revalidatePath } from 'next/cache';

// --- Definición de Tipos para la función 'guardarAsistenciaDiaria' ---

// Define la estructura de los detalles de asistencia para una materia específica en un día.
type DetalleMateriaDiaria = {
  materia_id: string; // ID de la materia (ej: 'MAT-101')
  status: string;     // Estatus de asistencia ('P', 'A', 'J', 'T')
  observacion: string;// Observaciones específicas para esa materia.
};

// Define la estructura del objeto de asistencia completo para un estudiante en un día.
type AsistenciaDiaria = {
  id: string; // Cédula del estudiante.
  presente: boolean; // Flags para determinar el estatus general.
  justificado: boolean;
  tarde: boolean;
  observaciones: string; // Observaciones generales para el día.
  detalle_materias: DetalleMateriaDiaria[]; // Un arreglo con los detalles por materia.
};

// ==================================================================
// == FUNCIÓN PARA REGISTRO DIARIO (Vista de Registro Diario)
// ==================================================================
/**
 * Guarda o actualiza la asistencia de un día completo para un grupo de estudiantes.
 * @param {Date} fecha - La fecha para la cual se está registrando la asistencia.
 * @param {AsistenciaDiaria[]} datosAsistencia - Un arreglo con los datos de asistencia de cada estudiante.
 * @returns {Promise<object>} Un objeto indicando el resultado de la operación.
 */
export async function guardarAsistenciaDiaria(
  fecha: Date, 
  datosAsistencia: AsistenciaDiaria[]
) {
  try {
    // Inicia una transacción de Prisma. Todas las operaciones dentro de este bloque
    // se ejecutarán como una única unidad. Si algo falla, todo se revierte.
    await prisma.$transaction(async (tx) => {
      // Normaliza la fecha a UTC para evitar problemas de zona horaria al guardarla en la BD.
      const fechaUTC = new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
      
      // Itera sobre los datos de asistencia de cada estudiante.
      for (const item of datosAsistencia) {
        // Convierte los booleanos (presente, justificado, tarde) a un único status de tipo string.
        let status = 'A'; // Ausente por defecto
        if (item.presente) status = 'P'; // Presente
        if (item.justificado) status = 'J'; // Justificado
        if (item.tarde) status = 'T'; // Tarde

        // `upsert` es una operación "update or insert" (actualizar o insertar).
        // Busca un registro de asistencia para un estudiante en una fecha específica.
        const asistenciaDiaria = await tx.asistencias_diarias.upsert({
          where: { persona_cedula_fecha: { persona_cedula: item.id, fecha: fechaUTC } }, // Condición de búsqueda (clave única).
          update: { status: status, observacion: item.observaciones }, // Si lo encuentra, actualiza estos campos.
          create: { persona_cedula: item.id, fecha: fechaUTC, status: status, observacion: item.observaciones }, // Si no lo encuentra, crea un nuevo registro con estos datos.
        });

        // Antes de agregar los nuevos detalles por materia, eliminamos todos los existentes
        // para ese día. Esto simplifica la lógica y evita tener que comparar uno por uno.
        await tx.asistencias_detalles.deleteMany({
          where: { asistencia_diaria_id: asistenciaDiaria.id },
        });

        // Si hay detalles por materia para guardar...
        if (item.detalle_materias && item.detalle_materias.length > 0) {
          // `createMany` es una forma eficiente de insertar múltiples registros a la vez.
          await tx.asistencias_detalles.createMany({
            // Se mapean los datos del arreglo para que coincidan con el esquema de la tabla `asistencias_detalles`.
            data: item.detalle_materias.map(detalle => ({
              asistencia_diaria_id: asistenciaDiaria.id, // Se vincula con el registro de asistencia diario creado/actualizado arriba.
              materia_id: detalle.materia_id,
              status: detalle.status,
              observacion: detalle.observacion,
            })),
          });
        }
      }
    });

    // Si la transacción se completa sin errores, se revalida la ruta para refrescar los datos en la UI.
    revalidatePath('/asistencia-estudiantil');
    return { success: true, message: 'Asistencia guardada con éxito.' };

  } catch (error) {
    // Si ocurre cualquier error durante la transacción, se captura aquí.
    console.error('Error al guardar la asistencia diaria:', error);
    return { success: false, message: 'Ocurrió un error al guardar.' };
  }
}


// --- Definición de Tipos para la función 'guardarCambiosAsistencia' ---

// Similar a DetalleMateriaDiaria, para la vista mensual.
type DetalleMateriaMensual = {
  materia_id: string;
  status: string;
  observacion: string;
};

// Define la estructura de un cambio de asistencia individual desde la vista mensual.
type CambioAsistencia = {
  cedula: string;
  fecha: string; // La fecha viene como un string en formato 'yyyy-MM-dd'.
  status: string; // El estatus ya viene como un string ('P', 'A', etc.).
  observacion: string;
  detalles: DetalleMateriaMensual[];
};

/**
 * Guarda un conjunto de cambios realizados desde la vista de registro mensual.
 * @param {CambioAsistencia[]} cambios - Un arreglo de objetos, cada uno representando un cambio en un día específico para un estudiante.
 * @returns {Promise<object>} Un objeto indicando el resultado de la operación.
 */
export async function guardarCambiosAsistencia(cambios: CambioAsistencia[]) {
  try {
    // Inicia la transacción para asegurar la atomicidad de todos los cambios.
    await prisma.$transaction(async (tx) => {
      // Itera sobre cada cambio individual enviado desde el cliente.
      for (const cambio of cambios) {
        // Convierte el string de fecha (ej: '2023-11-15') a un objeto Date en UTC.
        // Es crucial agregar 'T00:00:00.000Z' para asegurar que se interprete como el inicio del día en UTC.
        const fechaDate = new Date(`${cambio.fecha}T00:00:00.000Z`);

        // La lógica es idéntica a la función anterior: `upsert` para el registro principal.
        const asistenciaDiaria = await tx.asistencias_diarias.upsert({
          where: { persona_cedula_fecha: { persona_cedula: cambio.cedula, fecha: fechaDate } },
          update: { status: cambio.status, observacion: cambio.observacion },
          create: { persona_cedula: cambio.cedula, fecha: fechaDate, status: cambio.status, observacion: cambio.observacion },
        });

        // Elimina los detalles existentes para ese día.
        await tx.asistencias_detalles.deleteMany({
          where: { asistencia_diaria_id: asistenciaDiaria.id },
        });

        // Y crea los nuevos detalles por materia si existen.
        if (cambio.detalles && cambio.detalles.length > 0) {
          await tx.asistencias_detalles.createMany({
            data: cambio.detalles.map(d => ({
              asistencia_diaria_id: asistenciaDiaria.id,
              materia_id: d.materia_id,
              status: d.status,
              observacion: d.observacion,
            })),
          });
        }
      }
    });

    revalidatePath('/asistencia-estudiantil');
    return { success: true, message: 'Cambios guardados con éxito.' };

  } catch (error) {
    console.error('Error al guardar cambios de asistencia:', error);
    return { success: false, message: 'Error al guardar cambios.' };
  }
}