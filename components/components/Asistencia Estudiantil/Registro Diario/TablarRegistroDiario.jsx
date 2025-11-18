import React from 'react';
// Importa el componente de tabla base que se encargará del renderizado.
import GenericTable from '../../Componente generico/TablaBase';
// Importa varios componentes de Material-UI para crear la interfaz de la tabla.
import { Checkbox, TextField, IconButton, Button, Badge, Tooltip, Typography } from '@mui/material';
// Importa el ícono que se usará en el botón de detalles.
import NotesIcon from '@mui/icons-material/Notes';

// --- COMPONENTES DE CELDA REUTILIZABLES ---
// Se definen fuera del componente principal para evitar que se vuelvan a crear en cada renderizado.

/**
 * Un componente wrapper para el Checkbox de MUI, estandarizando su uso en la tabla.
 */
const CheckboxComponent = ({ value, onChange, disabled = false }) => (
  <Checkbox
    // `!!value` convierte cualquier valor (true, false, undefined, null) a un booleano estricto.
    checked={!!value}
    // Llama a la función `onChange` del padre con el nuevo estado del checkbox.
    onChange={(e) => onChange(e.target.checked)}
    color="primary"
    disabled={disabled}
  />
);

/**
 * Un componente wrapper para el TextField de MUI, estandarizando su apariencia en la tabla.
 */
const TextFieldComponent = ({ value, onChange }) => (
  <TextField
    value={value}
    onChange={(e) => onChange(e.target.value)}
    variant="outlined"
    size="small"
    fullWidth // Ocupa todo el ancho de la celda.
  />
);

/**
 * Componente que renderiza la tabla para el registro de asistencia diaria.
 * Es un componente de presentación controlado por su padre.
 * @param {object} props - Las props del componente.
 * @param {Array} props.fuenteDeDatos - Los datos (estudiantes/docentes) a mostrar en las filas.
 * @param {boolean} [props.vistaProfesor=false] - Flag para adaptar la tabla a la vista de profesor.
 * @param {Function} props.onCellChange - Callback que se ejecuta cuando el valor de una celda cambia.
 * @param {Function} props.onOpenDetalle - Callback que se ejecuta para abrir el modal de detalles.
 */
export default function TablaRegistroDiario({ fuenteDeDatos, vistaProfesor = false, onCellChange, onOpenDetalle, onEstudianteClick }) {

  // --- DEFINICIÓN DE LAS COLUMNAS DE LA TABLA ---
  // Este array define la estructura, encabezados y contenido de cada columna.
  const columns = [
    {
      field: 'nombre', // Coincide con la propiedad 'nombre' en los objetos de `fuenteDeDatos`.
      // El título de la columna cambia dinámicamente.
      headerName: `${vistaProfesor ? 'Profesor' : 'Estudiante'}`,
      align: 'ce',
      sx: { fontWeight: 'bold' }, // Estilo para el texto del encabezado.
      component: ({ rowData }) => (
        <Typography 
          variant="body2" 
          onClick={() => onEstudianteClick(rowData)} // <-- Llama a la función del padre
          sx={{ 
            cursor: 'pointer', 
            '&:hover': { textDecoration: 'underline' } 
          }}
        >
          {rowData.nombre}
        </Typography>
      )
    },
    {
      field: 'presente',
      headerName: 'Presente',
      align: 'center',
      // `component` es una prop especial de `GenericTable` que define cómo renderizar la celda.
      // Recibe `value` (el valor del campo 'presente') y `onChange` (una función para notificar cambios).
      component: ({ value, onChange }) => (
        <CheckboxComponent value={value} onChange={onChange} />
      )
    },
    {
      field: 'justificado',
      headerName: 'Justificado',
      align: 'center',
      component: ({ value, onChange }) => (
        <CheckboxComponent value={value} onChange={onChange} />
      )
    },
    {
      field: 'tarde',
      headerName: 'Tarde',
      align: 'center',
      component: ({ value, onChange }) => (
        <CheckboxComponent value={value} onChange={onChange} />
      )
    },
    {
      field: 'observaciones',
      headerName: 'Observaciones',
      align: 'left',
      component: ({ value, onChange }) => (
        <TextFieldComponent
          value={value}
          onChange={onChange}
        />
      )
    },

    // --- COLUMNA CONDICIONAL ---
    // Se utiliza el "spread syntax" con un operador ternario para añadir una columna dinámicamente.
    ...(!vistaProfesor ? [{ // Si `vistaProfesor` es FALSO, se añade este objeto de columna al array `columns`.
      field: 'detalle',
      headerName: 'Detalle',
      align: 'center',
      // `rowData` es otra prop especial de `GenericTable` que pasa los datos completos de la fila actual.
      component: ({ rowData }) => (
        // `Tooltip` muestra un mensaje de ayuda al pasar el cursor sobre el botón.
        <Tooltip title="Añadir/Ver detalles por materia">
          <IconButton onClick={() => onOpenDetalle(rowData)}>
            {/* 
              `Badge` muestra un pequeño círculo (insignia) con un número.
              `badgeContent` muestra la cantidad de detalles por materia que ya existen para ese estudiante.
            */}
            <Badge badgeContent={rowData.detalle_materias?.length || 0} color="primary">
                <NotesIcon />
            </Badge>
          </IconButton>
        </Tooltip>
      )
    }] : []), // Si `vistaProfesor` es VERDADERO, se añade un array vacío, lo que no agrega ninguna columna.
  ];
    
  // --- RENDERIZADO DEL COMPONENTE ---
  return (
    // Se usa un fragmento de React porque no se necesita un div contenedor extra.
    <>
      {/* Se renderiza el componente de tabla genérico. */}
      <GenericTable
        // Se le pasan los datos y la configuración de columnas.
        data={fuenteDeDatos}
        columns={columns}
        // La función `onCellChange` del padre se pasa directamente a `GenericTable`.
        onCellChange={onCellChange}
        // Se pasan props de estilo al contenedor de la tabla.
        containerProps={{
          sx: { 
            boxShadow: 3,
            borderRadius: 2,
            mt: 2
          }
        }}
        // Se pasan props de estilo que se aplicarán a cada celda (<td>) de la tabla.
        cellSx={{ py: 1.5, fontSize: '0.875rem' }}
      />

    </>    
  );
}