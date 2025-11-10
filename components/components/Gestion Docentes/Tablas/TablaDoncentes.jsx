import React from 'react';
// Importa componentes de Material-UI para la maquetación y la UI.
import { Box, Button, Grid,  Stack,  Typography } from '@mui/material';
// Importa los íconos que se usarán en la tarjeta.
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail';
import PhoneIcon from '@mui/icons-material/Phone';
import EditNoteIcon from '@mui/icons-material/EditNote';
import VisibilityIcon from '@mui/icons-material/Visibility';

/**
 * Componente que renderiza una cuadrícula de tarjetas de docentes.
 * @param {object} props - Las props del componente.
 * @param {Array} props.docentesFiltrados - La lista de docentes a mostrar.
 * @param {Function} props.onAction - La función callback que se ejecuta al hacer clic en un botón de acción.
 */
const TablaDoncentes = ({ docentesFiltrados, onAction }) => {
    return (
       <>
            {/* 
              El `Grid container` es el contenedor principal que organiza sus hijos (las tarjetas) en una cuadrícula.
              `spacing={1}` añade un pequeño espacio entre cada tarjeta.
            */}
            <Grid container spacing={1} sx={{ p: 2, borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#f9f9f9',minWidth: '1000px', width: '100%', }}>
                {/* Se itera sobre la lista de docentes filtrados para crear una tarjeta por cada uno. */}
                { docentesFiltrados.map((docente) => (
                    // Cada `Grid` item representa una tarjeta individual.
                    // La prop `size` podría ser necesaria para controlar cuántas tarjetas caben por fila en diferentes tamaños de pantalla (ej: `xs={12} sm={6} md={4}`).
                    <Grid key={docente.id} size={3} sx={{ display : 'flex', flexDirection: 'column', p: 2, border: '1px solid #ccc', borderRadius: '16px', backgroundColor: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.1)'}}>
                        {/* `flexGrow: 1` asegura que esta sección ocupe el espacio disponible, empujando los botones hacia abajo. */}
                        <Box sx={{ flexGrow: 1 }}>
                            {/* --- Encabezado de la Tarjeta --- */}
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', mr: 2 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 'bold', m: 0 }}> 
                                        {/* Muestra solo el primer nombre y el primer apellido. */}
                                        {`${docente.nombre.split(' ')[0]} ${docente.apellidos.split(' ')[0]}`.toString()} 
                                    </Typography>
                                    <Typography variant="subtitle"> <strong>Cedula:</strong> V-{docente.cedula} </Typography>
                                </Box>
                                {/* Indicador de Estado con estilo condicional. */}
                                <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 'fit-content', mb: 1, backgroundColor: docente.estado === 'Activo' ? '#d4edda' : '#f8d7da', color: docente.estado === 'Activo' ? '#155724' : '#721c24', padding: '4px 8px', borderRadius: '4px'}}>
                                    <Typography> {docente.estado} </Typography>
                                </Box>
                            </Box>
                    
                            {/* --- Cuerpo de la Tarjeta --- */}
                            <Box sx={{ mt: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                    <Typography> <strong>Cargo: </strong> {docente.cargo} </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                    <AlternateEmailIcon sx={{ mr: 1}}/>
                                    {/* `whiteSpace: 'nowrap'` y `textOverflow: 'ellipsis'` evitan que el texto largo rompa el diseño. */}
                                    <Typography sx={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden'}}> : {docente.email} </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                    <PhoneIcon />
                                    <Typography sx={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden'}}> : {docente.telefono} </Typography>
                                </Box>
                                <Box sx={{ mt: 2 }}>
                                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}> Carga Académica Asignada: </Typography>
                    
                                    {/* `Stack` es una forma moderna y sencilla de manejar layouts de fila/columna. */}
                                    <Stack
                                        direction="row"     // Los elementos se apilan horizontalmente.
                                        spacing={1}         // Espacio entre cada elemento.
                                        flexWrap="wrap"     // Si no caben en una línea, pasan a la siguiente.
                                        useFlexGap          // Mejora el comportamiento del espaciado con `flexWrap`.
                                        sx={{ mt: 1 }}
                                    >
                                        {/* Se itera sobre la carga académica del docente. */}
                                        {docente.seccion_docente_materia.map((carga) => (
                                            // Se muestra el nombre corto de la materia o su código si no tiene nombre corto.
                                            <Typography
                                                key={carga.id}
                                                variant="body2"
                                                sx={{ backgroundColor: '#e0f7fa', padding: '2px 8px', borderRadius: '4px' }}
                                            >
                                                <strong>{carga.materias.nombre_corto || carga.materias.id_materia}</strong>
                                            </Typography>
                                        ))}
                                    </Stack>
                                </Box>
                            </Box>
                        </Box>
                        {/* --- Pie de la Tarjeta (Botones de Acción) --- */}
                        {/* `mt: 'auto'` empuja esta sección al final de la tarjeta. */}
                        <Box sx={{ mt: 'auto', pt: 2, display: 'flex', justifyContent: 'space-around' }}>
                            <Button onClick={() => onAction("edit", docente)} startIcon={<EditNoteIcon />} variant="outlined" size="small" sx={{ fontSize: '12px' }}>
                                Editar
                            </Button>
                            <Button onClick={() => onAction("view", docente)} startIcon={<VisibilityIcon />} variant="contained" size="small" sx={{ fontSize: '12px' }}>
                                Ver Detalles
                            </Button>
                        </Box>
                    </Grid>
                ))}
            </Grid>
        </>
    );
  }

export default TablaDoncentes;