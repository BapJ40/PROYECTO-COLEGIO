import React from 'react';
// Importa componentes de Material-UI para la maquetación y la UI.
import { Typography, Grid, Chip, Paper, Box, Stack, Button } from '@mui/material';
// Importa funciones de `date-fns` para cálculos y formateo de fechas.
import { format, differenceInYears } from 'date-fns';
// Importa el componente de modal reutilizable.
import ModalGenerico from '../../Componente generico/ModalGenerico';

/**
 * Un componente auxiliar reutilizable para mostrar un par de "etiqueta-valor".
 */
const InfoItem = ({ label, value, labelSx, valueSx }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="caption" display="block" fontWeight={'bold'} sx={{ ...labelSx }}>
      {label}
    </Typography>
    <Typography variant="body1" align='center' component="div" sx={{ ...valueSx }}>
      {value || 'No especificado'} {/* Muestra 'No especificado' si el valor es nulo o indefinido. */}
    </Typography>
  </Grid>
);

/**
 * Un modal de solo lectura para mostrar la información detallada de una persona (estudiante o docente).
 * @param {object} props - Las props del componente.
 * @param {object} props.data - El objeto de datos de la persona a mostrar.
 * @param {boolean} [props.vistaProfesor=false] - Flag para adaptar la UI a la vista de profesor.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - La función para cerrar el modal.
 * @param {Function} props.onOpenAssignModal - Callback para abrir el modal de asignación de carga.
 */
export default function ModalVerPersona({ data, vistaProfesor = false, open, onClose, onOpenAssignModal }) {
  // "Guard Clause": Si no hay datos, no renderiza nada para evitar errores.
  if (!data) return null;

  // --- CÁLCULOS DERIVADOS ---
  // Calcula la edad de la persona a partir de su fecha de nacimiento.
  const edad = data.fecha_nacimiento ? differenceInYears(new Date(), new Date(data.fecha_nacimiento)) : null;
  // Calcula el total de asistencias (esta lógica parece ser específica para estudiantes y está comentada en tu original).
  const totalAsistencias = !vistaProfesor && data.asistencias
    ? Object.values(data.asistencias).reduce((sum, current) => sum + current, 0) : null;

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
  <ModalGenerico open={open} onClose={onClose} titulo={`Información de - ${data.nombre}`}>
        {/* --- SECCIÓN DATOS PERSONALES (COMÚN) --- */}
        <Grid container spacing={2} sx={{ mb: 2, display: 'flex', justifyContent: 'space-between' }}>
          <InfoItem label="Cédula" value={"V-" + data.cedula} />
          <InfoItem label="Nombre Completo" value={`${data.nombre} ${data.apellidos || ''}`} />
          {edad && <InfoItem label="Fecha de Nacimiento" value={`${format(new Date(data.fecha_nacimiento), 'dd/MM/yyyy')} (${edad} años)`} />}
          <InfoItem label="Género" value={data.genero} />
        </Grid>

        {/* --- SECCIÓN CONDICIONAL: INFORMACIÓN PROFESIONAL O ACADÉMICA --- */}
        <Typography variant="h6" fontWeight={'bold'} gutterBottom>{vistaProfesor ? 'Información Profesional' : 'Información Académica'}</Typography>
        <Grid container spacing={2} sx={{ mb: 2 }}>
              {vistaProfesor ? (
                // --- CONTENIDO PARA LA VISTA DE PROFESOR ---
                <>
                  <Grid container spacing={2} sx={{display: 'flex', justifyContent: 'space-around', width: '100%' }}>
                    <InfoItem label="Estado" labelSx={{ textAlign: 'center' }} value={<Chip label={data.estado} color={data.estado === 'Activo' ? 'success' : 'error'} size="small" />} />
                    <InfoItem label="Cargo" labelSx={{ textAlign: 'center' }} value={data.cargo} />
                    <InfoItem label="Titulo Universitario" labelSx={{ textAlign: 'center' }} value={data.titulo_universitario} />
                    <InfoItem label="Especialidad" labelSx={{ textAlign: 'center' }} value={data.especialidad} />
                    <InfoItem label="Fecha de Ingreso" labelSx={{ textAlign: 'center' }} value={data.fecha_ingreso ? format(new Date(data.fecha_ingreso), 'dd/MM/yyyy') : 'No especificado'} />
                  </Grid>
                  <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <InfoItem labelSx={{ textAlign: 'center' }} label="Materias" value={
                      <Stack spacing={0.5} sx={{ alignItems: 'center'}}>
                        {/* Muestra la lista de materias asignadas al docente. */}
                        {data.seccion_docente_materia && data.seccion_docente_materia.length > 0 ? (
                            data.seccion_docente_materia.map(carga => (
                                <Typography key={carga.id}>
                                    <strong>{carga.materias.id_materia + ' - ' + carga.materias.nombre}</strong>
                                </Typography>
                            ))
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                No tiene materias asignadas
                            </Typography>
                        )}
                      </Stack>} />
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 2 }}>
                        {/* Botón que delega la acción de abrir el siguiente modal al padre. */}
                        <Button onClick={onOpenAssignModal} variant="contained">
                          Gestionar Carga Académica
                        </Button>
                      </Box>
                  </Box>
                </>
              ) : (
                // --- CONTENIDO PARA LA VISTA DE ESTUDIANTE ---
                <>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <InfoItem label="Estado" labelSx={{ textAlign: 'center' }} value={<Chip label={data.estado} color={data.estado === 'Activo' ? 'success' : 'error'} size="small" />} />
                  <InfoItem label="Año" value={data.secciones.anios.nivel} /> 
                  <InfoItem label="Sección" value={data.secciones.letra_seccion} />
                  {totalAsistencias !== null && <InfoItem label="Asistencias (Total)" value={<Chip label={totalAsistencias} color={totalAsistencias > 150 ? 'primary' : 'warning'} />} />}
                </Box>
                </>
              )}
        </Grid>

        {/* --- SECCIÓN CONDICIONAL: INFORMACIÓN DEL REPRESENTANTE --- */}
        {/* Esta sección solo se muestra si NO es la vista de profesor. */}
        {!vistaProfesor && (
          <>
            <Typography variant="h6" fontWeight={'bold'} gutterBottom>Información del Representante</Typography>
            <Grid container spacing={2} sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <InfoItem label="Nombre" value={data.nombre_representante} />
              <InfoItem label="Cédula" value={"V-" + data.cedula_representante} />
              <InfoItem label="Teléfono" value={data.telefono_representante} />
            </Grid>
          </>
        )}
  </ModalGenerico>
  );
}