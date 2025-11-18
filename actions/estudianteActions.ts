// actions/estudianteActions.ts

// Directiva que identifica este archivo para que sus funciones se ejecuten como Server Actions.
'use server';

// Importa la instancia del cliente de Prisma y la función de revalidación de Next.js.
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// 1. DEFINICIÓN DE LA INTERFAZ DE DATOS
// Esta interfaz define la "forma" que debe tener un objeto de datos de estudiante,
// asegurando que el código que lo use reciba las propiedades correctas con los tipos correctos.
interface EstudianteData {
  cedula: string;
  nombre: string;
  apellidos: string;
  fecha_nacimiento: string; // Se recibe como string desde los formularios.
  genero?: string | null;     // Los campos con '?' son opcionales.
  email?: string | null;
  direccion?: string | null;
  nombre_representante?: string | null;
  cedula_representante?: string | null;
  telefono?: string | null;
  telefono_representante?: string | null;
  seccion_actual_id?: string | null;
  estado?: string | null;
}

/**
 * Agrega un nuevo estudiante a la base de datos.
 * @param {EstudianteData} data - Un objeto que cumple con la interfaz EstudianteData.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function agregarEstudiante(data: EstudianteData) {
  try {
    // 3. VALIDACIÓN DE DATOS
    // Se asegura de que los campos más importantes no estén vacíos.
      // if (!data.cedula || !data.nombre || !data.apellidos || !data.fecha_nacimiento) {
      //   return { success: false, message: 'Los campos obligatorios no pueden estar vacíos.' };
      // }
      // if (data.cedula && (!/^\d+$/.test(data.cedula) || data.cedula.length > 8)) {
      //   return { success: false, message: 'La cédula es inválida.' };
      // }
      // if (data.telefono && (!/^\d+$/.test(data.telefono) || data.telefono.length > 11)) {
      //   return { success: false, message: 'El teléfono del estudiante es inválido.' };
      // }
      // if (data.telefono_representante && (!/^\d+$/.test(data.telefono_representante) || data.telefono_representante.length > 11)) {
      //   return { success: false, message: 'El teléfono del representante es inválido.' };
      // }
      // if (data.nombre && !/^[a-zA-Z\s]+$/.test(data.nombre)) {
      //   return { success: false, message: 'El nombre contiene caracteres no permitidos.' };
      // }
      // if (data.apellidos && !/^[a-zA-Z\s]+$/.test(data.apellidos)) {
      //   return { success: false, message: 'Los apellidos contienen caracteres no permitidos.' };
      // }
    // 4. CREACIÓN DEL REGISTRO EN LA BASE DE DATOS
    await prisma.estudiantes.create({
      data: {
        cedula: data.cedula,
        nombre: data.nombre,
        apellidos: data.apellidos,
        genero: data.genero,
        // Convierte el string de fecha a un objeto Date en formato UTC.
        fecha_nacimiento: data.fecha_nacimiento ? new Date(`${data.fecha_nacimiento}T00:00:00.000Z`) : null,
        // Usa `|| null` para asegurar que los campos opcionales vacíos se guarden como NULL en la BD.
        email: data.email || null,
        direccion: data.direccion || null,
        nombre_representante: data.nombre_representante || null,
        cedula_representante: data.cedula_representante || null,
        telefono: data.telefono || null,
        telefono_representante: data.telefono_representante || null,
      },
    });

    // Invalida el caché de la página de estudiantes para que el nuevo registro aparezca.
    revalidatePath('/gestion-estudiantes');
    return { success: true, message: '¡Estudiante agregado con éxito!' };

  } catch (error) {
    // Maneja el error de Prisma 'P2002', que indica una violación de restricción única (cédula o email duplicados).
    if (error.code === 'P2002') {
      return { success: false, message: 'Error: La cédula o el email ya existen.' };
    }
    console.error('Error al agregar estudiante:', error);
    return { success: false, message: 'Ocurrió un error en el servidor.' };
  }
}

/**
 * Asigna o desasigna una sección a un estudiante específico.
 * @param {string} estudianteId - La cédula del estudiante a modificar.
 * @param {number | null} seccionId - El nuevo ID de la sección, o null para desasignar.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function asignarSeccionEstudiante(estudianteId: string, seccionId: number | null) {
  try {
    // Actualiza únicamente el campo 'seccion_actual_id' del estudiante.
    await prisma.estudiantes.update({
      where: { cedula: estudianteId },
      data: { seccion_actual_id: seccionId },
    });

    revalidatePath('/gestion-estudiantes');
    return { success: true, message: 'Sección asignada con éxito.' };
  } catch (error) {
    console.error('Error al asignar sección:', error);
    return { success: false, message: 'Error al asignar la sección.' };
  }
}

/**
 * Actualiza la información completa de un estudiante existente.
 * @param {string} cedula - La cédula del estudiante a actualizar.
 * @param {EstudianteData} data - El objeto con los nuevos datos.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function actualizarEstudiante(cedula: string, data: EstudianteData) {
  try {
    // if (!data.cedula || !data.nombre || !data.apellidos || !data.fecha_nacimiento) {
    //     return { success: false, message: 'Los campos obligatorios no pueden estar vacíos.' };
    //   }
    //   if (data.cedula && (!/^\d+$/.test(data.cedula) || data.cedula.length > 8)) {
    //     return { success: false, message: 'La cédula es inválida.' };
    //   }
    //   if (data.telefono && (!/^\d+$/.test(data.telefono) || data.telefono.length > 11)) {
    //     return { success: false, message: 'El teléfono del estudiante es inválido.' };
    //   }
    //   if (data.telefono_representante && (!/^\d+$/.test(data.telefono_representante) || data.telefono_representante.length > 11)) {
    //     return { success: false, message: 'El teléfono del representante es inválido.' };
    //   }
    //   if (data.nombre && !/^[a-zA-Z\s]+$/.test(data.nombre)) {
    //     return { success: false, message: 'El nombre contiene caracteres no permitidos.' };
    //   }
    //   if (data.apellidos && !/^[a-zA-Z\s]+$/.test(data.apellidos)) {
    //     return { success: false, message: 'Los apellidos contienen caracteres no permitidos.' };
    //   }
    // Usa el método 'update' de Prisma, identificando el registro por su clave única 'cedula'.
    await prisma.estudiantes.update({
      where: { cedula }, // Usa la cédula para encontrar el registro a actualizar.
      data: {
        nombre: data.nombre,
        apellidos: data.apellidos,
        fecha_nacimiento: data.fecha_nacimiento ? new Date(`${data.fecha_nacimiento}T00:00:00.000Z`) : null,
        email: data.email || null,
        genero: data.genero || null,
        telefono: data.telefono || null,
        direccion: data.direccion || null,
        nombre_representante: data.nombre_representante || null,
        cedula_representante: data.cedula_representante || null,
        telefono_representante: data.telefono_representante || null,
        // Convierte el ID de sección (que puede venir como string) a número, o lo deja como null.
        seccion_actual_id: data.seccion_actual_id ? parseInt(data.seccion_actual_id, 10) : null,
        estado: data.estado || 'Activo',
      },
    });
    revalidatePath('/gestion-estudiantes');
    return { success: true, message: 'Estudiante actualizado con éxito.' };
  } catch (error) {
    console.error('Error al actualizar estudiante:', error);
    return { success: false, message: 'Ocurrió un error en el servidor.' };
  }
}

/**
 * Elimina un estudiante de la base de datos.
 * @param {string} cedula - La cédula del estudiante a eliminar.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function borrarEstudiante(cedula: string) {
  try {
    // Usa el método 'delete' de Prisma, identificando el registro por su clave única 'cedula'.
    await prisma.estudiantes.delete({
      where: { cedula: cedula },
    });

    revalidatePath('/gestion-estudiantes');
    return { success: true, message: 'Estudiante eliminado con éxito.' };
  } catch (error) {
    console.error('Error al eliminar estudiante:', error);
    return { success: false, message: 'Ocurrió un error al eliminar el estudiante.' };
  }
}


/**
 * Importa una lista de estudiantes desde un array (ej: de un Excel).
 * @param {any[]} estudiantes - El array de objetos con los datos de los estudiantes.
 * @returns {Promise<object>} Un objeto con el resultado de la importación.
 */
export async function importarEstudiantes(estudiantes: any[]) {
  try {
    if (!estudiantes || estudiantes.length === 0) {
      return { success: false, message: 'No se encontraron estudiantes para importar.' };
    }

    // `Promise.all` es necesario porque la operación dentro de `map` es asíncrona (await prisma.secciones.findFirst).
    const datosParaPrisma = await Promise.all(
      estudiantes.map(async (filaOriginal) => {
        
        // --- LIMPIEZA DE CLAVES DE COLUMNA ---
        const est = {};
        for (const key in filaOriginal) {
          // Normaliza las cabeceras del Excel para que sean predecibles y consistentes.
          const claveLimpia = key.trim().toLowerCase()
                                .replace(/\s+/g, '_')
                                .replace(/ó/g, 'o').replace(/é/g, 'e').replace(/í/g, 'i').replace(/á/g, 'a').replace(/ú/g, 'u');
          est[claveLimpia] = filaOriginal[key];
        }

        let seccionId = null;
        
        // --- BÚSQUEDA DEL ID DE LA SECCIÓN EN LA BD ---
        const nivelAnioExcel = est['año'];
        const letraSeccionExcel = est['seccion'];

        if (nivelAnioExcel && letraSeccionExcel) {
          // Extrae solo el número del año (ej: de "1er Año" extrae 1).
          const nivelNumeroMatch = String(nivelAnioExcel).match(/\d+/);
          const nivelNumero = nivelNumeroMatch ? parseInt(nivelNumeroMatch[0], 10) : 0;
          
          if (nivelNumero > 0) {
            // Busca en la BD una sección que coincida con la letra y el nivel del año.
            const seccion = await prisma.secciones.findFirst({
              where: {
                letra_seccion: String(letraSeccionExcel).toUpperCase(),
                anios: { nivel: nivelNumero }, // Búsqueda a través de la relación.
              },
            });
            if (seccion) {
              seccionId = seccion.id_seccion; // Si la encuentra, guarda su ID.
            }
          }
        }
        
        // --- PARSEO DE FECHA DE NACIMIENTO ---
        let fechaNacimiento = null;
        const fechaExcel = est['fecha_de_nacimiento'];
        if (typeof fechaExcel === 'number') { // Maneja el formato numérico de Excel.
          fechaNacimiento = new Date(Math.round((fechaExcel - 25569) * 86400 * 1000));
        } else if (fechaExcel) { // Maneja formatos de texto 'dd/MM/yyyy'.
          const parts = String(fechaExcel).split(/[/.-]/);
          if (parts.length === 3) {
            fechaNacimiento = new Date(`${parts[2]}-${parts[1]}-${parts[0]}T00:00:00.000Z`);
          }
        }

        // --- CONSTRUCCIÓN DEL OBJETO FINAL PARA PRISMA ---
        return {
          cedula: String(est['cedula'] || ''),
          nombre: String(est['nombres'] || ''),
          apellidos: String(est['apellidos'] || ''),
          fecha_nacimiento: fechaNacimiento,
          genero: est['genero'] ? String(est['genero']) : null,
          email: est['direccion_de_correo_electronico'] ? String(est['direccion_de_correo_electronico']) : null,
          telefono: est['telefono'] ? String(est['telefono']) : null,
          direccion: est['direccion'] ? String(est['direccion']) : null,
          // Combina nombre y apellido del representante en un solo campo.
          nombre_representante: `${est['nombres_del_representante'] || ''} ${est['apellidos_del_representante'] || ''}`.trim(),
          cedula_representante: est['cedula_del_representante'] ? String(est['cedula_del_representante']) : null,
          telefono_representante: est['telefono_del_representante'] ? String(est['telefono_del_representante']) : null,
          seccion_actual_id: seccionId,
          estado: 'Activo'
        };
      })
    );
    
    // --- VALIDACIÓN FINAL Y ESCRITURA EN BD ---
    // Filtra cualquier fila que no tenga los datos mínimos después del procesamiento.
    const datosValidos = datosParaPrisma.filter(d => d.cedula && d.nombre && d.apellidos && d.fecha_nacimiento);
    
    if (datosValidos.length === 0) {
        return { success: false, message: 'Ninguna fila del Excel contenía los datos mínimos requeridos (cédula, nombre, apellidos, fecha).' };
    }
    
    // Inserta todos los registros válidos de una sola vez.
    const resultado = await prisma.estudiantes.createMany({
      data: datosValidos,
      skipDuplicates: true, // Si encuentra un estudiante con cédula duplicada, lo ignora y continúa.
    });
    
    revalidatePath('/gestion-estudiantes');
    return { success: true, message: `${resultado.count} de ${datosValidos.length} estudiantes importados con éxito.` };

  } catch (error) {
    console.error('Error al importar estudiantes:', error);
    return { success: false, message: 'Ocurrió un error en el servidor.' };
  }
}