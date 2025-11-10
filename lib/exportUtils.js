// lib/exportUtils.js
import * as XLSX from 'xlsx';

/**
 * Función genérica para exportar un array de objetos a un archivo Excel.
 * @param {Array<Object>} data - El array de datos a exportar.
 * @param {string} fileName - El nombre del archivo a descargar (ej: "Estudiantes.xlsx").
 */
export const exportToExcel = (data, fileName) => {
  // 1. Verificamos si hay datos para exportar.
  if (!data || data.length === 0) {
    alert("No hay datos para exportar.");
    return;
  }

  // 2. Creamos una nueva "hoja de cálculo" a partir de nuestros datos JSON.
  const worksheet = XLSX.utils.json_to_sheet(data);

  // 3. Creamos un nuevo "libro de trabajo".
  const workbook = XLSX.utils.book_new();

  // 4. Añadimos nuestra hoja de cálculo al libro, dándole un nombre ("Datos").
  XLSX.utils.book_append_sheet(workbook, worksheet, "Datos");

  // 5. Opcional: Ajustar el ancho de las columnas para que se vea mejor.
  // Esto es un poco más avanzado, pero mejora mucho el resultado.
  const maxWidths = data.reduce((widths, row) => {
    Object.keys(row).forEach(key => {
      const length = String(row[key] || '').length;
      if (!widths[key] || length > widths[key]) {
        widths[key] = length;
      }
    });
    return widths;
  }, {});
  worksheet["!cols"] = Object.keys(maxWidths).map(key => ({
    wch: Math.max(key.length, maxWidths[key]) + 2 // Ancho del contenido o del encabezado, más un pequeño margen
  }));

  // 6. Provocamos la descarga del archivo en el navegador del usuario.
  XLSX.writeFile(workbook, fileName);
};