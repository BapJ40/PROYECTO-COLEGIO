import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format, getMonth } from 'date-fns';
import { es } from 'date-fns/locale';

// --- FUNCIÓN DE AYUDA PARA FORMATEAR FECHAS ---
const toLocalDateString = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Función principal para generar un reporte de asistencia en formato PDF.
 * @param {object} reporteData - El objeto con los datos procesados del reporte.
 * @param {object} infoPeriodo - Información sobre el período del reporte (tipo, fecha o lapso).
 * @param {string} anio - El nombre del año académico.
 * @param {string} seccion - El nombre de la sección.
 */
export const generarReportePDF = (reporteData, infoPeriodo, anio, seccion) => {
  // "Guard Clause": Si no hay datos, muestra una alerta y detiene la ejecución.
  if (!reporteData || !reporteData.datosDetallados) {
    alert("No hay datos para generar el reporte.");
    return;
  }

  // 1. INICIALIZACIÓN DEL DOCUMENTO PDF
  const doc = new jsPDF({ 
    orientation: infoPeriodo.tipo === 'mensual' ? 'portrait' : 'portrait',
    unit: 'mm', 
    format: 'letter' 
  });
  
  const { datosDetallados, diasHabiles } = reporteData;

  // 2. GENERACIÓN DE TÍTULOS Y SUBTÍTULOS DINÁMICOS
  const titulo = `Reporte de Asistencia`;
  let subtitulo;
  let nombreArchivoPeriodo;

  if (infoPeriodo.tipo === 'mensual') {
    const mesAnio = format(infoPeriodo.fecha, "MMMM 'de' yyyy", { locale: es });
    subtitulo = `Sección: ${anio} - "${seccion}" | Mes: ${mesAnio.charAt(0).toUpperCase() + mesAnio.slice(1)}`;
    nombreArchivoPeriodo = format(infoPeriodo.fecha, 'yyyy-MM');
  } else {
    subtitulo = `Sección: ${anio} - "${seccion}" | ${infoPeriodo.lapso.label}`;
    nombreArchivoPeriodo = infoPeriodo.lapso.label.replace(' ', '_');
  }

  doc.setFontSize(18);
  doc.text(titulo, 14, 20);
  doc.setFontSize(12);
  doc.text(subtitulo, 14, 28);
  
  // 3. LÓGICA DE TABLA DINÁMICA
  let head, body, columnStyles, didDrawCell, startY = 35;

  // Se muestra la tabla de resumen solo si el reporte es mensual.
  if (infoPeriodo.tipo === 'mensual') {
    doc.setFontSize(14);
    doc.text("Resumen General de la Sección", 14, 35);
    const totalAsistenciasPosibles = datosDetallados.length * diasHabiles.length;
    const totalAsistenciasReales = datosDetallados.reduce((sum, estudiante) => sum + estudiante.presentes, 0);
    const porcentajeGeneral = totalAsistenciasPosibles > 0 ? Math.round((totalAsistenciasReales / totalAsistenciasPosibles) * 100) : 0;
    
    // `autoTable` dibuja la tabla de resumen.
    autoTable(doc, {
      startY: 40,
      // --- ¡CÓDIGO RESTAURADO! ---
      body: [
        ['Total de Estudiantes', datosDetallados.length],
        ['Días Hábiles en el Mes', diasHabiles.length],
        ['Total Asistencias (P + T)', totalAsistenciasReales],
        ['Asistencia General', `${porcentajeGeneral}%`],
      ],
      theme: 'plain',
      styles: { fontSize: 10 },
    });
    // Se actualiza la posición vertical para la siguiente tabla.
    startY = doc.lastAutoTable.finalY + 10;
  }

  doc.setFontSize(12);
  doc.text("Asistencia Detallada", 14, startY);

  // 4. CONSTRUCCIÓN DE LA TABLA PRINCIPAL (DETALLADA)
  if (infoPeriodo.tipo === 'mensual') {
    // Para el reporte mensual, la cabecera contiene los días del mes.
    head = [['Estudiante', ...diasHabiles.map(d => format(d, 'd')), 'Total']];
    body = datosDetallados.map(estudiante => {
      const fila = [estudiante.nombre];
      diasHabiles.forEach(dia => {
        fila.push(estudiante[toLocalDateString(dia)]?.status || ''); 
      });
      const diasTotales = diasHabiles.length;
      const presentes = estudiante.presentes;
      const porcentaje = diasTotales > 0 ? Math.round((presentes / diasTotales) * 100) : 0;
      const totalString = `${presentes}/${diasTotales} (${porcentaje}%)`;
      fila.push(totalString);
      return fila;
    });

    columnStyles = { 0: { cellWidth: 40, halign: 'left' }, [head[0].length - 1]: { cellWidth: 15, fontStyle: 'bold' } };
    
    // `didDrawCell` es un hook de jspdf-autotable para personalizar el renderizado de celdas.
    didDrawCell = (data) => { 
      if (data.section === 'body' && data.column.index > 0 && data.column.index <= diasHabiles.length) {
        const status = data.cell.raw;
        let color;
        // --- ¡CÓDIGO RESTAURADO! ---
        switch (status) {
          case 'P': color = [76, 175, 80]; break;
          case 'T': color = [255, 193, 7]; break;
          case 'J': color = [33, 150, 243]; break;
          case 'A': color = [244, 67, 54]; break;
          default: color = [224, 224, 224]; break;
        }
        if (color) {
          doc.setFillColor(color[0], color[1], color[2]);
          doc.rect(data.cell.x, data.cell.y, data.cell.width, data.cell.height, 'F');
          doc.setTextColor(255, 255, 255);
          doc.setFontSize(6);
          // --- ¡CÓDIGO RESTAURADO! ---
          doc.text(String(status), data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2, { halign: 'center', valign: 'middle' });
        }
      }
    };
  } else { // Si es por lapso
    const mesesDelLapso = [...new Set(diasHabiles.map(dia => getMonth(dia)))];
    head = [['Estudiante', ...mesesDelLapso.map(m => format(new Date(0, m), 'MMM', { locale: es }).replace('.','')), 'Total Lapso']];
    
    body = datosDetallados.map(estudiante => {
      const fila = [estudiante.nombre];
      mesesDelLapso.forEach(mes => {
        const dataMes = estudiante[`mes_${mes}`];
        if (dataMes) {
          const { presentes, totalDias } = dataMes;
          const porcentaje = totalDias > 0 ? Math.round((presentes / totalDias) * 100) : 0;
          const textoCelda = `${presentes}/${totalDias} (${porcentaje}%)`;
          fila.push(textoCelda);
        } else {
          fila.push('N/A');
        }
      });
      const presentes = estudiante.total_presentes_lapso;
      const diasTotales = estudiante.total_dias_lapso;
      const porcentaje = diasTotales > 0 ? Math.round((presentes / diasTotales) * 100) : 0;
      const totalLapsoString = `${presentes}/${diasTotales} (${porcentaje}%)`;
      fila.push(totalLapsoString);
      return fila;
    });
    
    // --- ¡CÓDIGO RESTAURADO! ---
    columnStyles = { 0: { cellWidth: 'auto', halign: 'left' } };
    didDrawCell = null;
  }

  // 5. DIBUJA LA TABLA PRINCIPAL EN EL PDF
  autoTable(doc, {
    startY: startY + 4,
    head: head,
    body: body,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [44, 62, 80] },
    columnStyles: columnStyles,
    didDrawCell: didDrawCell,
  });

  // 6. GUARDA EL DOCUMENTO PDF
  const nombreArchivo = `Reporte_${anio}_${seccion}_${nombreArchivoPeriodo}.pdf`;
  doc.save(nombreArchivo);
};