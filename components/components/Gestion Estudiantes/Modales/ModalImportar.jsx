import React from 'react';
// Importa componentes de Material-UI para la maquetación y la UI.
import { Box, Button, Typography, List, ListItem, ListItemText, CircularProgress, Alert, AlertTitle } from '@mui/material';
// Importa el componente de modal reutilizable.
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa la librería 'xlsx' (SheetJS) para leer archivos de Excel.
import * as XLSX from 'xlsx';
// Importa la Server Action específica para importar estudiantes.
import { importarEstudiantes } from '@/actions/estudianteActions';

/**
 * Un modal que gestiona todo el proceso de importación de estudiantes desde un archivo Excel.
 * @param {object} props - Las props del componente.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - La función para cerrar el modal.
 */
export default function ModalImportar({ open, onClose }) {
  // --- GESTIÓN DE ESTADO ---
  const [isPending, startTransition] = React.useTransition();
  const [datos, setDatos] = React.useState([]); // Almacena los datos del Excel.
  const [nombreArchivo, setNombreArchivo] = React.useState('');
  const [mensaje, setMensaje] = React.useState({ text: '', type: 'info' });

  /**
   * Manejador que se ejecuta cuando el usuario selecciona un archivo.
   */
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setNombreArchivo(file.name);
      setMensaje({ text: 'Leyendo archivo...', type: 'info' });
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          // `defval: ""` es importante: asegura que las celdas vacías en Excel se traten como strings vacíos en lugar de `undefined`.
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
          setDatos(jsonData);
          setMensaje({ text: `Se encontraron ${jsonData.length} registros. Revisa la vista previa y haz clic en "Importar".`, type: 'info' });
        } catch (error) {
          setMensaje({ text: 'Error al leer el archivo. Asegúrate de que el formato es correcto.', type: 'error' });
          setDatos([]);
        }
      };
      reader.onerror = () => {
        setMensaje({ text: 'No se pudo leer el archivo.', type: 'error' });
        setDatos([]);
      };
      reader.readAsArrayBuffer(file);
    }
  };

  /**
   * Manejador para el botón de "Importar".
   * Llama a la Server Action con los datos "purificados".
   */
  const handleImportar = () => {
    if (datos.length === 0) return;
    
    startTransition(async () => {
      // --- "Purificación" de datos ---
      // 1. Convierte el array de objetos a un string JSON.
      const datosString = JSON.stringify(datos);
      // 2. Convierte ese string de vuelta a un array de objetos.
      //    Este proceso elimina cualquier método o prototipo no estándar que `xlsx`
      //    pudiera haber añadido, asegurando que se envíen objetos planos y serializables al servidor.
      const datosPlanos = JSON.parse(datosString);

      // 3. Envía los datos "limpios" a la Server Action.
      const resultado = await importarEstudiantes(datosPlanos);
      
      setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
      if (resultado.success) {
        setTimeout(() => {
          handleClose();
        }, 2000);
      }
    });
  };

  /**
   * Función para resetear el estado interno del modal.
   */
  const resetState = () => {
    setDatos([]);
    setNombreArchivo('');
    setMensaje({ text: '', type: 'info' });
  };

  /**
   * Manejador para cerrar el modal. Resetea el estado antes de llamar a onClose.
   */
  const handleClose = () => {
    resetState();
    onClose();
  };

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <ModalGenerico open={open} onClose={handleClose} titulo="Importar Estudiantes desde Excel">
      <Box sx={{ p: 2 }}>
        {/* Componente de alerta con instrucciones para el usuario. */}
        <Alert severity="info" sx={{ mb: 2 }}>
          <AlertTitle>Instrucciones</AlertTitle>
          Asegúrate de que tu archivo Excel tenga encabezados de columna como: 
          <strong> Cedula, Nombres, Apellidos, Año, Seccion,</strong> etc. 
          Cualquier otra columna extra será ignorada automáticamente.
        </Alert>
        
        {/* Sección para seleccionar el archivo. */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button variant="contained" component="label" disabled={isPending}>
            Seleccionar Archivo
            <input type="file" hidden accept=".xlsx, .xls" onChange={handleFileChange} />
          </Button>
          {nombreArchivo && <Typography sx={{ fontStyle: 'italic' }}>{nombreArchivo}</Typography>}
        </Box>

        {/* --- VISTA PREVIA --- */}
        {datos.length > 0 && (
          <Box sx={{ mt: 2, maxHeight: 200, overflowY: 'auto', border: '1px solid #ddd', p: 1, borderRadius: 1 }}>
            <Typography variant="subtitle2">Vista Previa (primeros 5 registros):</Typography>
            <List dense>
              {datos.slice(0, 5).map((item, index) => (
                <ListItem key={index} divider>
                  <ListItemText 
                    // Se accede a las propiedades usando la notación de corchetes `[]`
                    // porque los nombres de las columnas pueden contener espacios o caracteres especiales.
                    primary={`${item['Nombres'] || ''} ${item['Apellidos'] || ''}`} 
                    secondary={`C.I: ${item['Cedula'] || 'N/A'}`} 
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        {/* --- BOTONES DE ACCIÓN --- */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 3 }}>
          {isPending ? <CircularProgress size={24} sx={{ mr: 'auto' }} /> : (
            mensaje.text && <Typography sx={{ mr: 'auto', color: `${mensaje.type}.main` }}>{mensaje.text}</Typography>
          )}
          <Button onClick={handleClose} sx={{ mr: 1 }} disabled={isPending}>Cancelar</Button>
          <Button onClick={handleImportar} variant="contained" disabled={datos.length === 0 || isPending}>
            {isPending ? 'Importando...' : `Importar ${datos.length} Registros`}
          </Button>
        </Box>
      </Box>
    </ModalGenerico>
  );
}