import React from 'react';
// Importa todos los componentes necesarios de Material-UI para construir una tabla.
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  TextField,
  IconButton,
  Box
} from '@mui/material';
// Se importan los íconos, aunque en esta versión final no se usan directamente,
// sino que se pasan a través de la prop `actions`.
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';

/**
 * Un componente de tabla genérico y altamente reutilizable.
 * Su estructura y contenido se definen completamente a través de props.
 * @param {object} props - Las props del componente.
 * @param {Array} [props.data=[]] - El array de objetos a renderizar como filas.
 * @param {Array} [props.columns=[]] - La configuración de las columnas de la tabla.
 * @param {Array} [props.actions=[]] - La configuración para los botones de acción por fila.
 * @param {object} [props.sx={}] - Estilos para la etiqueta <Table>.
 * @param {object} [props.containerProps={}] - Props para el componente <TableContainer>.
 * @param {object} [props.cellSx={}] - Estilos para cada <TableCell>.
 * @param {Function} [props.onCellChange=() => {}] - Callback para cambios en celdas editables.
 * @param {Function} [props.onActionClick=() => {}] - Callback para clics en botones de acción.
 */
const GenericTable = ({
  data = [],
  columns = [],
  actions = [],
  sx = {},
  containerProps = {},
  cellSx = {},
  onCellChange = () => {},
  onActionClick = () => {}
}) => {
  return (
    // `TableContainer` proporciona un contenedor con estilos y scroll si es necesario.
    // `{...containerProps}` permite al padre pasar props como `component={Paper}`.
    <TableContainer component={Paper} {...containerProps}>
      <Table sx={{ minWidth: 650, ...sx }} aria-label="generic table">
        <TableHead>
          <TableRow>
            {/* Itera sobre la configuración de columnas para crear los encabezados. */}
            {columns.map((column) => (
              <TableCell 
                key={column.field} 
                align={column.align || 'left'} // Alineación del encabezado.
                sx={{ fontWeight: 'bold', ...cellSx }} // Estilo en negrita por defecto.
              >
                {column.headerName}
              </TableCell>
            ))}
            {/* Renderizado condicional: La columna de acciones solo aparece si se define al menos una acción. */}
            {actions.length > 0 && (
              <TableCell align="center" sx={{ fontWeight: 'bold', ...cellSx }}>
                Acciones
              </TableCell>
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {/* Itera sobre los datos para crear cada fila de la tabla. */}
          {data.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {/* Para cada fila, itera de nuevo sobre las columnas para crear cada celda. */}
              {columns.map((column) => (
                <TableCell 
                  key={`${rowIndex}-${column.field}`} 
                  align={column.align || 'left'} // Alineación de la celda.
                  sx={cellSx}
                >
                  {/* --- RENDERIZADO DE CELDA PERSONALIZADO --- */}
                  {column.component ? (
                    // Si la columna tiene un `component` definido, lo renderiza.
                    column.component({ 
                      // Le inyecta las props que el componente de celda podría necesitar:
                      value: row[column.field], // El valor de esta celda específica.
                      onChange: (newValue) => onCellChange(rowIndex, column.field, newValue), // Una función para notificar cambios.
                      rowData: row, // Los datos completos de la fila actual.
                      rowIndex: rowIndex // El índice de la fila actual.
                    })
                  ) : (
                    // Si no hay `component`, simplemente renderiza el valor del dato.
                    row[column.field]
                  )}
                </TableCell>
              ))}
              
              {/* Renderizado condicional: La celda con los botones de acción. */}
              {actions.length > 0 && (
                <TableCell align="center" sx={cellSx}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                    {/* Itera sobre la configuración de acciones para crear cada botón. */}
                    {actions.map((action) => (
                      <IconButton
                        key={action.name}
                        color={action.color || 'primary'}
                        // Al hacer clic, llama al callback del padre con el nombre de la acción y los datos de la fila.
                        onClick={() => onActionClick(action.name, row)}
                      >
                        {action.icon}
                      </IconButton>
                    ))}
                  </Box>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default GenericTable;