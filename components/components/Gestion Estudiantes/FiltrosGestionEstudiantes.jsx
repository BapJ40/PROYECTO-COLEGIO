import React from 'react';
// Importa componentes de Material-UI para la maquetación y la UI.
import { Box, Button, Autocomplete, TextField } from '@mui/material';
// Importa íconos de MUI.
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import DropdownSelector from '../Componente generico/BotonGrado';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import PublishIcon from '@mui/icons-material/Publish';

/**
 * Componente que renderiza la barra de filtros y acciones para la página de Gestión de Estudiantes.
 * Es un componente de presentación completamente controlado por su padre.
 * @param {object} props - Las props del componente.
 * // ... (descripción de cada prop)
 */
export default function FiltrosGestionEstudiantes({
  año, onAñoChange, añoOptions, seccion, seccionOptions, onSeccionChange, 
  onAgregarEstudiante, onImportarDatos, onExportar, exportarDisabled, busqueda, onBusquedaChange
}) {
  return (
    // El contenedor principal usa Flexbox para alinear todos los elementos.
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, mr: 2 }}>
      
      {/* --- BÚSQUEDA CON AUTOCOMPLETE --- */}
      <TextField
        label="Buscar Estudiante por Nombre o Cédula"
        variant="outlined"
        value={busqueda}
        onChange={onBusquedaChange}
        sx={{ flex: 1, mr: 2 }}
      />

      {/* --- FILTROS Y BOTONES A LA DERECHA --- */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2}}>
        {/* Selector de Año */}
        <DropdownSelector 
          label="Año"
          options={añoOptions}
          value={año}
          onChange={(e) => onAñoChange(e.target.value)}
        />

        {/* Selector de Sección */}
        <DropdownSelector
          label="Seccion"
          options={seccionOptions}
          value={seccion}
          onChange={(e) => onSeccionChange(e.target.value)}
        />

        {/* Botón para Importar */}
        <Button variant='outlined' size="medium" startIcon={<FileDownloadIcon />} sx={{ fontSize: '20px', py: 1 }} onClick={onImportarDatos}>
          Importar 
        </Button>

        {/* Botón para Exportar */}
        <Button 
          variant='outlined' 
          startIcon={<PublishIcon />} 
          onClick={onExportar}
          disabled={exportarDisabled} // El padre controla si este botón está habilitado.
          sx={{ fontSize: '20px', py: 1 }}
        >
          Exportar Tabla
        </Button>

        {/* Botón para Agregar Estudiante */}
        <Button 
          onClick={onAgregarEstudiante} 
          startIcon={<GroupAddIcon />} 
          variant="contained" 
          disabled={!seccion} // Se deshabilita si no se ha seleccionado una sección.
          sx={{ fontSize: '20px', py: 1 }}
        >
          Agregar
        </Button>
      </Box>
    </Box>
  )
}