import React from 'react';
// Importa componentes de Material--UI para la maquetación y la UI.
import { Box, Button, Typography, List, ListItem, ListItemText, CircularProgress, Alert, AlertTitle } from '@mui/material';
// Importa el componente de modal reutilizable.
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa la librería 'xlsx' (SheetJS) para leer y parsear archivos de Excel.
import * as XLSX from 'xlsx';
// Importa la Server Action que se encargará de la lógica de importación masiva en el servidor.
import { importarDocentes } from '@/actions/docenteActions';

/**
 * Un modal que gestiona todo el proceso de importación de docentes desde un archivo Excel.
 * @param {object} props - Las props del componente.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - La función para cerrar el modal.
 */
export default function ModalImportarDocentes({ open, onClose }) {
  // --- GESTIÓN DE ESTADO ---
  const [isPending, startTransition] = React.useTransition();
  const [datos, setDatos] = React.useState([]); // Almacena los datos leídos del Excel.
  const [nombreArchivo, setNombreArchivo] = React.useState(''); // Almacena el nombre del archivo seleccionado.
  const [mensaje, setMensaje] = React.useState({ text: '', type: 'info' }); // Para mostrar mensajes al usuario.

  /**
   * Manejador que se ejecuta cuando el usuario selecciona un archivo.
   * Lee el archivo y lo convierte a JSON.
   */
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setNombreArchivo(file.name);
      // FileReader es una API del navegador para leer archivos.
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          // 1. Lee el contenido del archivo como un array de bytes.
          const data = new Uint8Array(e.target.result);
          // 2. La librería 'xlsx' lee los datos binarios.
          const workbook = XLSX.read(data, { type: 'array' });
          // 3. Obtiene la primera hoja del libro de Excel.
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          // 4. Convierte la hoja a un array de objetos JSON.
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
          // 5. Guarda los datos en el estado y muestra un mensaje de éxito.
          setDatos(jsonData);
          setMensaje({ text: `Se encontraron ${jsonData.length} docentes. Revisa la vista previa.`, type: 'info' });
        } catch (error) {
          setMensaje({ text: 'Error al leer el archivo. Asegúrate de que el formato sea correcto.', type: 'error' });
          setDatos([]);
        }
      };
      // Inicia la lectura del archivo.
      reader.readAsArrayBuffer(file);
    }
  };

  /**
   * Manejador para el botón de "Importar".
   * Llama a la Server Action con los datos parseados.
   */
  const handleImportar = () => {
    startTransition(async () => {
      // Se crea una copia "plana" de los datos para asegurar que no se envíen objetos complejos o prototipos.
      const datosPlanos = JSON.parse(JSON.stringify(datos));
      // Se llama a la Server Action.
      const resultado = await importarDocentes(datosPlanos);
      setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
      if (resultado.success) {
        setTimeout(() => handleClose(), 2000); // Cierra el modal tras un retraso si tuvo éxito.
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
    <ModalGenerico open={open} onClose={handleClose} titulo="Importar Docentes desde Excel">
      <Box sx={{ p: 2 }}>
        {/* Componente de alerta con instrucciones para el usuario. */}
        <Alert severity="info" sx={{ mb: 2 }}>
          <AlertTitle>Instrucciones</AlertTitle>
          Tu archivo Excel debe tener encabezados como: <strong>cedula, nombre, apellidos, email, fecha_ingreso, cargo,</strong> etc.
        </Alert>
        
        {/* Sección para seleccionar el archivo. */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {/* El botón actúa como una etiqueta (`component="label"`) para el input de archivo oculto. */}
          <Button variant="contained" component="label" disabled={isPending}>
            Seleccionar Archivo
            <input type="file" hidden accept=".xlsx, .xls" onChange={handleFileChange} />
          </Button>
          {nombreArchivo && <Typography sx={{ fontStyle: 'italic' }}>{nombreArchivo}</Typography>}
        </Box>

        {/* --- VISTA PREVIA --- */}
        {/* Se muestra solo si se han cargado datos. */}
        {datos.length > 0 && (
          <Box sx={{ mt: 2, maxHeight: 200, overflowY: 'auto', border: '1px solid #ddd', p: 1, borderRadius: 1 }}>
            <Typography variant="subtitle2">Vista Previa (primeros 5 registros):</Typography>
            <List dense>
              {/* Se usa `.slice(0, 5)` para mostrar solo los primeros 5 elementos. */}
              {datos.slice(0, 5).map((item, index) => (
                <ListItem key={index} divider>
                  <ListItemText 
                    primary={`${item.nombre || ''} ${item.apellidos || ''}`} 
                    secondary={`C.I: ${item.cedula || 'N/A'}`} 
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        {/* --- BOTONES DE ACCIÓN --- */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 3 }}>
          {/* Muestra un spinner de carga o el mensaje de estado. */}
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