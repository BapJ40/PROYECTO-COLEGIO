import React from 'react';
// Importa el componente Box de Material-UI (MUI) para el layout.
import Box from '@mui/material/Box';
// Importa componentes personalizados para los selectores.
import DropdownSelector from '../../Componente generico/BotonGrado';
import SelectorMesAno from '../Registro Mensual/BotonMesAno';
// Importa componentes de MUI para el botón y el selector de texto.
import { Button, TextField, MenuItem } from '@mui/material';
// Importa un ícono para el botón de generar reporte.
import FileDownloadIcon from '@mui/icons-material/FileDownload';

// Opciones estáticas para el selector de tipo de reporte.
// Se define fuera del componente para que no se vuelva a crear en cada renderizado.
const tipoReporteOptions = [
  { value: 'mensual', label: 'Reporte Mensual' },
  { value: 'lapso', label: 'Reporte por Lapso' },
];

/**
 * Componente de barra de herramientas para los filtros de la página de reportes.
 * Es un componente controlado, gestionado enteramente por su padre.
 * @param {object} props - Las props del componente.
 * // ... (descripción detallada de cada prop)
 */
export default function BotonesReportes({
  año, seccion, tipoReporte, fechaMensual, lapso,
  onAñoChange, onSeccionChange, onTipoReporteChange, onFechaMensualChange, onLapsoChange,
  añoOptions = [], seccionOptions = [], vistaProfesor = false,
  onGenerarReporte, reporteDeshabilitado, lapsoOptions = [],
}) {
  return (
     // El contenedor principal usa Flexbox para alinear todos los filtros horizontalmente.
     // `justifyContent: 'space-between'` distribuye el espacio, empujando el botón de generar a la derecha.
     <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      
      {/* --- RENDERIZADO CONDICIONAL DE FILTROS DE AÑO/SECCIÓN --- */}
      {/* Estos selectores solo se muestran si la prop `vistaProfesor` es `false`. */}
      {!vistaProfesor && (
        <>
          <DropdownSelector
            label="Año"
            options={añoOptions}
            value={año}
            onChange={(e) => onAñoChange(e.target.value)}
          />
          <DropdownSelector
            label="Sección"
            options={seccionOptions}
            value={seccion}
            onChange={(e) => onSeccionChange(e.target.value)}
          />
        </>
      )}

     {/* --- SELECTOR DE TIPO DE REPORTE --- */}
      {/* Se utiliza un `TextField` de MUI con la prop `select` para crear un menú desplegable. */}
      <TextField
        label="Tipo de Reporte"
        select
        value={tipoReporte}
        onChange={(e) => onTipoReporteChange(e.target.value)}
        sx={{ minWidth: 180 }}
      >
        {/* Se itera sobre el array `tipoReporteOptions` para generar cada `MenuItem`. */}
        {tipoReporteOptions.map(option => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
      
      {/* --- RENDERIZADO CONDICIONAL DEL SELECTOR DE FECHA/LAPSO --- */}
      {/* Se usa un operador ternario para mostrar un componente u otro basado en el `tipoReporte` seleccionado. */}
      {tipoReporte === 'mensual' ? (
        // Si el tipo de reporte es 'mensual', se renderiza el selector de mes y año.
        <SelectorMesAno 
          fechaActual={fechaMensual} 
          onFechaChange={onFechaMensualChange} 
        />
      ) : (
        // Si el tipo de reporte es 'lapso', se renderiza un selector para los lapsos.
        <TextField
          label="Lapso Escolar"
          select
          value={lapso}
          onChange={(e) => onLapsoChange(e.target.value)}
          sx={{ minWidth: 150 }}
        >
          {lapsoOptions.map(option => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      )}

      {/* --- BOTÓN DE ACCIÓN PARA GENERAR REPORTE --- */}
      <Button 
        variant="contained" 
        color="primary"
        // `startIcon` coloca un ícono al principio del texto del botón.
        startIcon={<FileDownloadIcon />}
        // `onClick` llama a la función del padre para iniciar la generación del reporte.
        onClick={onGenerarReporte}
        // `disabled` es controlado por el padre, probablemente basándose en si se han seleccionado todos los filtros necesarios.
        disabled={reporteDeshabilitado}
      >
        Generar Reporte
      </Button>      
    </Box>
  );
}