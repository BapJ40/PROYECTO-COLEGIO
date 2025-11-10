// actions/docenteActions.ts

// Directiva que habilita el uso de Server Actions en este archivo.
'use server';

// Importa el cliente de Prisma para interactuar con la base de datos.
import { prisma } from '@/lib/prisma';
// Importa la función de Next.js para invalidar el caché y refrescar los datos en la UI.
import { revalidatePath } from 'next/cache';

// Define una interfaz de TypeScript para asegurar la estructura y el tipado
// de los datos de un docente que se reciben desde un formulario o una API.
interface DocenteData {
  cedula: string;
  nombre: string;
  apellidos: string;
  fecha_nacimiento: string; // Se recibe como string desde el formulario.
  email: string;
  genero?: string | null; // El '?' indica que el campo es opcional.
  telefono?: string | null;
  direccion?: string | null;
  titulo_universitario?: string | null;
  especialidad?: string | null;
  fecha_ingreso: string; // También se recibe como string.
  cargo?: string | null;
  estado?: string | null;
}

/**
 * Agrega un nuevo docente a la base de datos.
 * @param {DocenteData} data - Un objeto con la información del docente.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function agregarDocente(data: DocenteData) {
  try {
    // Validación básica para campos obligatorios.
    if (!data.cedula || !data.nombre || !data.apellidos) {
      return { success: false, message: 'Cédula, nombre y apellidos son obligatorios.' };
    }

    // Utiliza Prisma para crear un nuevo registro en la tabla 'docentes'.
    await prisma.docentes.create({
      data: {
        cedula: data.cedula,
        nombre: data.nombre,
        apellidos: data.apellidos,
        // Convierte los strings de fecha a objetos Date en formato UTC para evitar problemas de zona horaria.
        fecha_nacimiento: new Date(`${data.fecha_nacimiento}T00:00:00.000Z`),
        email: data.email,
        telefono: data.telefono,
        direccion: data.direccion,
        titulo_universitario: data.titulo_universitario,
        especialidad: data.especialidad,
        fecha_ingreso: new Date(`${data.fecha_ingreso}T00:00:00.000Z`),
        cargo: data.cargo,
        estado: data.estado || 'Activo', // Si el estado no se proporciona, se asigna 'Activo' por defecto.
        genero: data.genero,
      },
    });

    // Invalida el caché para la página de gestión de docentes, forzando una actualización de los datos.
    revalidatePath('/gestion-docentes');
    return { success: true, message: 'Docente agregado con éxito.' };
  } catch (error) {
    // Manejo de error específico de Prisma para violaciones de restricción única (ej: cédula o email duplicados).
    if (error.code === 'P2002') {
      return { success: false, message: 'Error: La cédula o el email ya existen.' };
    }
    console.error("Error al agregar docente:", error);
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Actualiza la información de un docente existente.
 * @param {number} id - El ID único del docente a actualizar.
 * @param {DocenteData} data - El objeto con los nuevos datos del docente.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function actualizarDocente(id: number, data: DocenteData) {
  try {
    // Utiliza Prisma para actualizar un registro. 'where' especifica cuál, y 'data' contiene los nuevos valores.
    await prisma.docentes.update({
      where: { id },
      data: {
        nombre: data.nombre,
        apellidos: data.apellidos,
        fecha_nacimiento: new Date(`${data.fecha_nacimiento}T00:00:00.000Z`),
        email: data.email,
        telefono: data.telefono,
        direccion: data.direccion,
        titulo_universitario: data.titulo_universitario,
        especialidad: data.especialidad,
        fecha_ingreso: new Date(`${data.fecha_ingreso}T00:00:00.000Z`),
        cargo: data.cargo,
        estado: data.estado,
        genero: data.genero,
      },
    });

    revalidatePath('/gestion-docentes');
    return { success: true, message: 'Docente actualizado con éxito.' };
  } catch (error) {
    console.error("Error al actualizar docente:", error);
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Asigna una carga académica (una materia en una sección) a un docente.
 * @param {number} docenteId - El ID del docente.
 * @param {number} seccionId - El ID de la sección.
 * @param {string} materiaId - El ID de la materia.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function asignarCargaDocente(
  docenteId: number, 
  seccionId: number, 
  materiaId: string
) {
  try {
    // Antes de crear, se verifica si esta asignación ya existe para evitar duplicados.
    const existente = await prisma.seccion_docente_materia.findFirst({
      where: {
        docente_id: docenteId,
        seccion_id: seccionId,
        materia_id: materiaId,
      },
    });

    if (existente) {
      return { success: false, message: 'Esta materia ya está asignada a este docente en esta sección.' };
    }

    // Si no existe, se crea la nueva asignación en la tabla intermedia.
    await prisma.seccion_docente_materia.create({
      data: {
        docente_id: docenteId,
        seccion_id: seccionId,
        materia_id: materiaId,
      },
    });

    revalidatePath('/gestion-docentes');
    return { success: true, message: 'Carga académica asignada con éxito.' };
  } catch (error) {
    console.error('Error al asignar carga académica:', error);
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Elimina un docente de la base de datos.
 * @param {number} id - El ID del docente a eliminar.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function borrarDocente(id: number) {
  try {
    // Utiliza Prisma para eliminar el registro. Si hay relaciones (ej: cargas académicas)
    // y el schema de Prisma está configurado con `onDelete: Cascade`, esas relaciones también se borrarán.
    await prisma.docentes.delete({
      where: { id: id },
    });

    revalidatePath('/gestion-docentes');
    return { success: true, message: 'Docente eliminado con éxito.' };
  } catch (error) {
    console.error('Error al eliminar docente:', error);
    return { success: false, message: 'Ocurrió un error al eliminar el docente.' };
  }
}


/**
 * Importa una lista de docentes desde un array (generalmente proveniente de un archivo Excel/CSV).
 * @param {any[]} docentes - Un array de objetos donde cada objeto es un docente.
 * @returns {Promise<object>} Un objeto con el resultado de la importación.
 */
export async function importarDocentes(docentes: any[]) {
  try {
    // Verifica si hay datos para procesar.
    if (!docentes || docentes.length === 0) {
      return { success: false, message: 'No se encontraron docentes para importar.' };
    }

    // Mapea el array de entrada a un formato compatible con el schema de Prisma.
    const datosParaPrisma = docentes.map(filaOriginal => {
      
      // --- 1. LÓGICA DE LIMPIEZA DE CLAVES ---
      // Esta sección normaliza los nombres de las columnas del archivo de origen.
      const doc = {};
      for (const key in filaOriginal) {
        // Convierte las claves a un formato estándar: minúsculas, sin tildes, sin espacios, etc.
        // Esto hace que la importación sea robusta ante variaciones como "Cédula", "cedula", "cédula_identidad".
        const claveLimpia = key.trim().toLowerCase()
                              .replace(/\s+/g, '_')
                              .replace(/[áäà]/g, 'a').replace(/[éëè]/g, 'e')
                              .replace(/[íïì]/g, 'i').replace(/[óöò]/g, 'o')
                              .replace(/[úüù]/g, 'u');
        doc[claveLimpia] = filaOriginal[key];
      }
      
      // Función de ayuda para convertir diferentes formatos de fecha a un objeto Date válido.
      const parsearFecha = (fecha) => {
        if (!fecha) return null;
        // Maneja el formato numérico de fecha de Excel.
        if (typeof fecha === 'number') {
          return new Date(Math.round((fecha - 25569) * 86400 * 1000));
        }
        // Maneja formatos de texto como 'dd/MM/yyyy' o 'yyyy-MM-dd'.
        const parts = String(fecha).split(/[/.-]/);
        if (parts.length === 3) {
          // Heurística: si la primera parte es mayor a 31, es probable que sea el año (formato yyyy-MM-dd).
          if (parseInt(parts[0], 10) > 31) {
            return new Date(`${parts[0]}-${parts[1]}-${parts[2]}T00:00:00.000Z`);
          }
          // De lo contrario, se asume el formato dd/MM/yyyy.
          return new Date(`${parts[2]}-${parts[1]}-${parts[0]}T00:00:00.000Z`);
        }
        // Intenta un parseo directo si los formatos anteriores fallan.
        return new Date(`${fecha}T00:00:00.000Z`);
      };

      // --- 2. CONSTRUCCIÓN DEL OBJETO FINAL ---
      // Se crea el objeto final que se insertará en la BD, usando las claves ya limpias.
      return {
        // Se asegura de que los valores sean del tipo correcto (String, Date, etc.).
        cedula: String(doc['cedula'] || ''),
        nombre: String(doc['nombre'] || doc['nombres'] || ''), // Acepta 'nombre' o 'nombres' como clave.
        apellidos: String(doc['apellidos'] || ''),
        fecha_nacimiento: parsearFecha(doc['fecha_de_nacimiento']),
        genero: doc['genero'] ? String(doc['genero']) : null,
        email: String(doc['email'] || doc['correo_electronico'] || ''), // Acepta 'email' o 'correo_electronico'.
        telefono: doc['telefono'] ? String(doc['telefono']) : null,
        direccion: doc['direccion'] ? String(doc['direccion']) : null,
        titulo_universitario: doc['titulo_universitario'] ? String(doc['titulo_universitario']) : null,
        especialidad: doc['especialidad'] ? String(doc['especialidad']) : null,
        fecha_ingreso: parsearFecha(doc['fecha_de_ingreso']),
        cargo: doc['cargo'] ? String(doc['cargo']) : null,
        estado: 'Activo', // Se asigna 'Activo' a todos los docentes importados.
      };
      // Filtra las filas que no tienen los datos mínimos requeridos después de la limpieza.
    }).filter(d => d.cedula && d.nombre && d.apellidos && d.email && d.fecha_ingreso && d.fecha_nacimiento);

    if (datosParaPrisma.length === 0) {
        return { success: false, message: 'Ninguna fila del Excel contenía los datos mínimos requeridos.' };
    }

    // `createMany` es el comando de Prisma para insertar múltiples registros de una sola vez, es muy eficiente.
    const resultado = await prisma.docentes.createMany({
      data: datosParaPrisma,
      skipDuplicates: true, // ¡Muy importante! Si se encuentra un docente con una cédula/email que ya existe, simplemente lo omite en lugar de lanzar un error.
    });

    revalidatePath('/gestion-docentes');
    
    // Devuelve un mensaje de éxito indicando cuántos registros se insertaron.
    return { success: true, message: `${resultado.count} de ${datosParaPrisma.length} docentes importados con éxito.` };

  } catch (error) {
    console.error('Error al importar docentes:', error);
    return { success: false, message: 'Ocurrió un error en el servidor.' };
  }
}