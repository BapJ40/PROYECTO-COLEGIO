// actions/academicoActions.ts

// Esta directiva marca el archivo para que sus funciones se ejecuten como "Server Actions" de Next.js.
// Esto permite que estas funciones del lado del servidor sean llamadas directamente desde componentes del cliente,
// de forma segura y sin necesidad de crear rutas de API explícitas.
'use server';

// Importa la instancia del cliente de Prisma, que es el ORM (Object-Relational Mapper)
// utilizado para interactuar con la base de datos de una manera segura y tipada.
import { prisma } from '@/lib/prisma';

// Importa una función de Next.js que permite invalidar el caché de una ruta específica.
// Cuando los datos cambian, se llama a esta función para que Next.js vuelva a generar la página
// y los usuarios vean la información actualizada.
import { revalidatePath } from 'next/cache';

/**
 * Agrega un nuevo año académico (ej: 1er Año, 2do Año) a la base de datos.
 * @param {FormData} formData - Datos enviados desde un formulario HTML. Debe contener 'nivel' y 'nombre'.
 * @returns {Promise<object>} Un objeto que indica si la operación fue exitosa (`success`) y un mensaje (`message`).
 */
export async function agregarAnio(formData: FormData) {
  try {
    // Extrae los datos del objeto FormData.
    const nivel = parseInt(formData.get('nivel') as string, 10);
    const nombre = formData.get('nombre') as string;

    // Validación básica para asegurarse de que los campos necesarios no estén vacíos.
    if (!nivel || !nombre) {
      return { success: false, message: 'Nivel y nombre son obligatorios.' };
    }

    // Usa el cliente de Prisma para crear un nuevo registro en la tabla 'anios'.
    await prisma.anios.create({
      data: { nivel, nombre },
    });

    // Invalida el caché de la página de gestión académica para que se muestre el nuevo año.
    revalidatePath('/gestion-academica');
    return { success: true, message: 'Año agregado con éxito.' };
  } catch (error) {
    // Manejo de errores específicos. El código 'P2002' de Prisma indica una violación de restricción única
    // (es decir, ya existe un registro con ese 'nivel' o 'nombre').
    if (error.code === 'P2002') {
      return { success: false, message: 'Error: El nivel o nombre del año ya existe.' };
    }
    // Para cualquier otro error, devuelve un mensaje genérico.
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Agrega una nueva sección (ej: Sección 'A') a la base de datos.
 * @param {FormData} formData - Datos del formulario con 'letra_seccion', 'periodo_escolar', 'anio_id', etc.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function agregarSeccion(formData: FormData) {
  try {
    // Extrae y convierte los datos del formulario.
    const letra_seccion = formData.get('letra_seccion') as string;
    const periodo_escolar = formData.get('periodo_escolar') as string;
    const anio_id = parseInt(formData.get('anio_id') as string, 10);
    // El 'docente_guia_id' es opcional, por lo que se comprueba si existe antes de convertirlo. Si no, se asigna 'null'.
    const docente_guia_id = formData.get('docente_guia_id') ? parseInt(formData.get('docente_guia_id') as string, 10) : null;

    // Validación de campos obligatorios.
    if (!letra_seccion || !periodo_escolar || !anio_id) {
      return { success: false, message: 'Todos los campos son obligatorios.' };
    }

    // Crea el nuevo registro en la tabla 'secciones'. La letra se convierte a mayúsculas por consistencia.
    await prisma.secciones.create({
      data: {
        letra_seccion: letra_seccion.toUpperCase(),
        periodo_escolar,
        anio_id,
        docente_guia_id,
      },
    });

    revalidatePath('/gestion-academica');
    return { success: true, message: 'Sección agregada con éxito.' };
  } catch (error) {
    console.error(error); // Imprime el error real en la consola del servidor para depuración.
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Actualiza los datos de una sección existente.
 * @param {number} id - El ID de la sección que se va a actualizar.
 * @param {FormData} formData - Los nuevos datos para la sección.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function actualizarSeccion(id: number, formData: FormData) {
  try {
    // La lógica de extracción de datos es similar a la de 'agregarSeccion'.
    const letra_seccion = formData.get('letra_seccion') as string;
    const periodo_escolar = formData.get('periodo_escolar') as string;
    const anio_id = parseInt(formData.get('anio_id') as string, 10);
    const docente_guia_id = formData.get('docente_guia_id') ? parseInt(formData.get('docente_guia_id') as string, 10) : null;

    if (!letra_seccion || !periodo_escolar || !anio_id) {
      return { success: false, message: 'Todos los campos son obligatorios.' };
    }

    // Usa 'update' de Prisma en lugar de 'create'. El 'where' especifica qué registro actualizar.
    await prisma.secciones.update({
      where: { id_seccion: id },
      data: {
        letra_seccion: letra_seccion.toUpperCase(),
        periodo_escolar,
        anio_id,
        docente_guia_id,
      },
    });

    revalidatePath('/gestion-academica');
    return { success: true, message: 'Sección actualizada con éxito.' };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Agrega una nueva materia (ej: Matemática) a la base de datos.
 * @param {FormData} formData - Datos del formulario con 'id_materia', 'nombre', etc.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function agregarMateria(formData: FormData) {
  try {
    const id_materia = formData.get('id_materia') as string;
    const nombre = formData.get('nombre') as string;
    // ¡NUEVO CAMPO!
    const anio_id = parseInt(formData.get('anio_id') as string, 10);
    
    // Campos opcionales
    const nombre_corto = formData.get('nombre_corto') as string || null;
    const area_conocimiento = formData.get('area_conocimiento') as string || null;
    const descripcion = formData.get('descripcion') as string || null;

    // ¡NUEVA VALIDACIÓN!
    if (!id_materia || !nombre || !anio_id) {
      return { success: false, message: 'Código, Nombre y Año son obligatorios.' };
    }

    // Usamos una transacción para asegurar que ambas operaciones se completen
    await prisma.$transaction(async (tx) => {
      // 1. Creamos la materia
      await tx.materias.create({
        data: {
          id_materia,
          nombre,
          nombre_corto,
          area_conocimiento,
          descripcion,
        },
      });

      // 2. Creamos la relación en la tabla 'planes_de_estudio'
      await tx.planes_de_estudio.create({
        data: {
          anio_id: anio_id,
          materia_id: id_materia,
        },
      });
    });

    revalidatePath('/gestion-academica');
    return { success: true, message: 'Materia y su asignación de año han sido creadas con éxito.' };
    
  } catch (error) {
    if (error.code === 'P2002') {
      return { success: false, message: 'Error: El código de la materia ya existe.' };
    }
    console.error("Error al agregar materia:", error);
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Actualiza los datos de una materia existente.
 * @param {string} id - El ID (código) de la materia a actualizar.
 * @param {FormData} formData - Los nuevos datos para la materia.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function actualizarMateria(id: string, formData: FormData) {
  try {
    const nombre = formData.get('nombre') as string;
    const nombre_corto = formData.get('nombre_corto') as string || null;
    const area_conocimiento = formData.get('area_conocimiento') as string || null;
    const descripcion = formData.get('descripcion') as string || null;

    if (!nombre) {
      return { success: false, message: 'El nombre es obligatorio.' };
    }

    await prisma.materias.update({
      where: { id_materia: id },
      data: {
        nombre,
        nombre_corto,
        area_conocimiento,
        descripcion,
      },
    });

    revalidatePath('/gestion-academica');
    return { success: true, message: 'Materia actualizada con éxito.' };
  } catch (error) {
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Asigna una carga académica, vinculando un docente, una sección y una materia.
 * @param {FormData} formData - Datos con 'docente_id', 'seccion_id' y 'materia_id'.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function asignarCarga(formData: FormData) {
  try {
    const docente_id = parseInt(formData.get('docente_id') as string, 10);
    const seccion_id = parseInt(formData.get('seccion_id') as string, 10);
    const materia_id = formData.get('materia_id') as string;

    if (!docente_id || !seccion_id || !materia_id) {
      return { success: false, message: 'Debe seleccionar un docente, sección y materia.' };
    }

    // Verificación clave: antes de crear, se comprueba si ya existe una asignación
    // para la misma materia en la misma sección, para evitar duplicados.
    const existente = await prisma.seccion_docente_materia.findUnique({
      where: {
        // Se busca por el índice único compuesto por 'seccion_id' y 'materia_id'.
        seccion_id_materia_id: { seccion_id, materia_id },
      },
    });

    if (existente) {
      return { success: false, message: 'Error: Esta materia ya tiene un docente asignado en esta sección.' };
    }

    // Si no existe, se crea la nueva asignación.
    await prisma.seccion_docente_materia.create({
      data: { docente_id, seccion_id, materia_id },
    });

    revalidatePath('/gestion-academica');
    return { success: true, message: 'Asignación creada con éxito.' };
  } catch (error) {
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Elimina una asignación de carga académica.
 * @param {number} id - El ID único del registro de asignación a eliminar.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function removerCarga(id: number) {
  try {
    // Usa 'delete' de Prisma para eliminar el registro que coincide con el ID.
    await prisma.seccion_docente_materia.delete({
      where: { id },
    });

    revalidatePath('/gestion-academica');
    return { success: true, message: 'Asignación eliminada con éxito.' };
  } catch (error) {
    return { success: false, message: 'Error en el servidor.' };
  }
}

/**
 * Elimina una materia de la base de datos.
 * @param {string} id - El ID (código) de la materia a eliminar.
 * @returns {Promise<object>} Un objeto con el resultado de la operación.
 */
export async function borrarMateria(id: string) {
  try {
    // Intenta eliminar la materia.
    await prisma.materias.delete({
      where: {
        id_materia: id,
      },
    });

    revalidatePath('/gestion-academica');
    return { success: true, message: 'Materia eliminada con éxito.' };
  } catch (error) {
    // Manejo de error específico: 'P2003' de Prisma indica una violación de restricción de clave foránea.
    // Esto ocurre si se intenta borrar una materia que todavía está siendo usada en otra tabla (ej: una asignación).
    if (error.code === 'P2003') { 
        return { success: false, message: 'Error: No se puede eliminar la materia porque está en uso en un plan de estudios o asignación.' };
    }
    console.error('Error al eliminar materia:', error);
    return { success: false, message: 'Ocurrió un error al eliminar la materia.' };
  }
}