// Importa la biblioteca principal de React.
import React from 'react';
// Importa componentes de Material-UI (MUI) para la estructura visual.
import { Box, Typography, IconButton } from '@mui/material';
// Importa los íconos de flechas de MUI.
import { ArrowBackIosNew, ArrowForwardIos } from '@mui/icons-material';
// Importa funciones específicas de la librería 'date-fns' para manipular y formatear fechas.
import { format, addMonths, subMonths } from 'date-fns';
// Importa la configuración regional (locale) en español para 'date-fns', para que los meses se muestren como "Enero", "Febrero", etc.
import { es } from 'date-fns/locale';

/**
 * Función de ayuda para poner en mayúscula la primera letra de una cadena de texto.
 * @param {string} str - La cadena a capitalizar.
 * @returns {string} La cadena con la primera letra en mayúscula.
 */
const capitalizarMes = (str) => {
  if (!str) return ''; // Guarda contra valores nulos o indefinidos.
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Componente que renderiza un selector de mes y año con botones de navegación.
 * @param {object} props - Las props del componente.
 * @param {Date} [props.fechaActual=new Date()] - La fecha que se debe mostrar. Si no se proporciona, usa la fecha actual por defecto.
 * @param {Function} props.onFechaChange - La función callback que se invoca cuando el usuario cambia el mes.
 */
export default function SelectorMesAno({ fechaActual = new Date(), onFechaChange }) {
  
  /**
   * Función que se ejecuta al hacer clic en el botón de "mes anterior".
   */
  const irAlMesAnterior = () => {
    // Se verifica que la prop `onFechaChange` haya sido proporcionada antes de llamarla.
    // Esto hace que el componente sea más robusto y no falle si se usa sin esta prop.
    if (onFechaChange) {
      // Se calcula la nueva fecha (un mes antes de la fecha actual) usando `subMonths`.
      const nuevaFecha = subMonths(fechaActual, 1);
      // Se llama a la función del padre con la nueva fecha.
      onFechaChange(nuevaFecha);
    }
  };

  /**
   * Función que se ejecuta al hacer clic en el botón de "mes siguiente".
   */
  const irAlMesSiguiente = () => {
    if (onFechaChange) {
      // Se calcula la nueva fecha (un mes después de la fecha actual) usando `addMonths`.
      const nuevaFecha = addMonths(fechaActual, 1);
      onFechaChange(nuevaFecha);
    }
  };

  // Se formatea la fecha actual para mostrarla como texto (ej: "Noviembre De 2023").
  // `format` es de `date-fns`. El segundo argumento es el patrón de formato.
  // `{ locale: es }` asegura que se use el idioma español.
  const textoFecha = capitalizarMes(
    format(fechaActual, "MMMM 'De' yyyy", { locale: es })
  );

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <Box>
      {/* Etiqueta del selector. */}
      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: 'text.secondary', mb: 0.5 }}>
        Mes y Año
      </Typography>
      {/* Contenedor principal del selector con bordes y alineación flex. */}
      <Box 
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          border: '1px solid #e0e0e0', 
          borderRadius: 1, 
          width: 'fit-content' // El ancho se ajusta al contenido.
        }}
      >
        {/* Botón para ir al mes anterior. */}
        <IconButton onClick={irAlMesAnterior} aria-label="mes anterior">
          <ArrowBackIosNew sx={{ fontSize: '1rem' }} />
        </IconButton>
        
        {/* Texto que muestra el mes y año actuales. */}
        <Typography 
          variant="body1" 
          sx={{ mx: 2, width: '160px', textAlign: 'center', fontWeight: 500 }}
        >
          {textoFecha}
        </Typography>

        {/* Botón para ir al mes siguiente. */}
        <IconButton onClick={irAlMesSiguiente} aria-label="mes siguiente">
          <ArrowForwardIos sx={{ fontSize: '1rem' }} />
        </IconButton>
      </Box>
    </Box>
  );
}