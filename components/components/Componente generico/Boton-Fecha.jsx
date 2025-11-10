// BotonFecha.jsx (VERSIÓN MEJORADA Y SEGURA)
import React from 'react';
import TextField from '@mui/material/TextField';
import { format, isValid } from 'date-fns'; // <-- ¡Importamos 'isValid'!

export default function BotonFecha({ fecha, onFechaChange }) {
  
  // Si la fecha en el estado es válida, la formateamos. Si no, usamos un string vacío.
  // Esto previene errores si el estado 'fecha' alguna vez se corrompe.
  const fechaString = isValid(fecha) ? format(fecha, 'yyyy-MM-dd') : '';

  const handleDateChange = (event) => {
    const nuevoValorString = event.target.value;
    
    // --- ¡AQUÍ ESTÁ LA VALIDACIÓN! ---
    
    // 1. Creamos un objeto de fecha a partir del string del input.
    //    'new Date()' maneja 'yyyy-MM-dd' correctamente, pero necesitamos ajustar la zona horaria.
    //    Añadir 'T00:00:00' fuerza a que se interprete como la medianoche en la zona horaria local.
    const nuevaFecha = new Date(`${nuevoValorString}T00:00:00`);

    // 2. Usamos 'isValid()' para comprobar si la fecha es válida.
    //    Esto será 'false' si el input está vacío ('') o si el formato es incorrecto.
    if (isValid(nuevaFecha)) {
      // 3. Si es válida, llamamos a la función del padre para actualizar el estado.
      onFechaChange(nuevaFecha);
    }
    // 4. Si NO es válida, no hacemos NADA. El estado 'fecha' en el padre no cambia
    //    y la aplicación no se rompe. El input simplemente mostrará el valor inválido o vacío.
  };

  return (
    <TextField
      label="Fecha"
      type="date"
      InputLabelProps={{ shrink: true }}
      sx={{ minWidth: '210px' }}
      value={fechaString}
      onChange={handleDateChange}
    />
  );
}