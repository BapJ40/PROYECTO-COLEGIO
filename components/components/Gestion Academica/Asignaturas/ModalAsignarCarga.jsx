import React from 'react';
// Importa componentes de Material-UI para la maquetación y el formulario.
import { Box, Button, Grid, Typography, MenuItem, TextField } from '@mui/material';
// Importa el componente de modal reutilizable.
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa la Server Action que se encargará de crear la asignación en la base de datos.
import { asignarCarga } from '@/actions/academicoActions';

/**
 * Un modal que contiene un formulario para asignar una carga académica a un docente.
 * @param {object} props - Las props del componente.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - Función para cerrar el modal.
 * @param {Array} props.aniosDisponibles - Lista de años para el selector.
 * @param {Array} props.seccionesDisponibles - Lista de secciones para el selector.
 * @param {Array} props.materiasDisponibles - Lista de materias para el selector.
 * @param {Array} props.docentesDisponibles - Lista de docentes para el selector.
 */
export default function ModalAsignarCarga({ 
  open, 
  onClose, 
  aniosDisponibles, 
  seccionesDisponibles, 
  materiasDisponibles, 
  docentesDisponibles 
}) {
  // --- GESTIÓN DE ESTADO ---

  // Hook `useTransition` para manejar el estado de carga al enviar el formulario.
  const [isPending, startTransition] = React.useTransition();
  // Estado para mostrar mensajes de éxito/error del servidor.
  const [mensaje, setMensaje] = React.useState({ text: '', type: 'error' });

  // Estado local para manejar el filtro en cascada: el valor del selector de Año.
  const [anio, setAnio] = React.useState('');

  // --- CÁLCULOS MEMORIZADOS (OPTIMIZACIÓN) ---
  // Se utiliza `useMemo` para transformar los arrays de datos al formato {value, label}
  // que los selectores necesitan. Esto solo se recalcula si los datos originales cambian.

  const anioOptions = React.useMemo(() => aniosDisponibles.map(a => ({ value: a.id_anio, label: a.nombre })), [aniosDisponibles]);
  
  // ¡Lógica de filtro en cascada! Las opciones de sección se recalculan solo si `anio` cambia.
  const seccionOptions = React.useMemo(() => {
    if (!anio) return []; // Si no hay año seleccionado, no hay opciones.
    return seccionesDisponibles
      .filter(s => s.anio_id === anio) // Filtra las secciones que pertenecen al año seleccionado.
      .map(s => ({ value: s.id_seccion, label: `Sección ${s.letra_seccion} (${s.periodo_escolar})` }));
  }, [anio, seccionesDisponibles]);

  const materiaOptions = React.useMemo(() => materiasDisponibles.map(m => ({ value: m.id_materia, label: m.nombre })), [materiasDisponibles]);
  const docenteOptions = React.useMemo(() => docentesDisponibles.map(d => ({ value: d.id, label: `${d.nombre} ${d.apellidos}` })), [docentesDisponibles]);

  /**
   * Manejador que se ejecuta cuando se envía el formulario.
   * Llama a la Server Action `asignarCarga`.
   * @param {FormData} formData - Datos del formulario.
   */
  const handleAction = (formData) => {
    setMensaje({ text: '', type: 'error' });
    startTransition(async () => {
      const resultado = await asignarCarga(formData);
      setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
      // Si tiene éxito, cierra el modal después de un breve retraso.
      if (resultado.success) {
        setTimeout(() => onClose(), 1500);
      }
    });
  };

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <ModalGenerico open={open} onClose={onClose} titulo="Crear Nueva Asignación">
      <Box component="form" action={handleAction} sx={{ p: 2 }}>
        <Grid container spacing={2}>
          {/* Selector de Año (controlado por el estado local `anio`) */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField 
              label="Año" 
              select 
              fullWidth 
              value={anio} 
              onChange={(e) => setAnio(e.target.value)}
              sx={{ minWidth: 150 }}
            >
              {anioOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
          {/* Selector de Sección (no controlado, usa name/defaultValue para la Server Action) */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField 
              name="seccion_id" 
              label="Sección" 
              select 
              fullWidth 
              required 
              disabled={!anio} // Se deshabilita si no se ha seleccionado un año.
              defaultValue=""
              sx={{ minWidth: 150 }}
            >
              {seccionOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
          {/* Selector de Materia */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField 
              name="materia_id" 
              label="Materia" 
              select 
              fullWidth 
              required 
              defaultValue=""
              sx={{ minWidth: 150 }}
            >
              {materiaOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
          {/* Selector de Docente */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField 
              name="docente_id" 
              label="Docente" 
              select 
              fullWidth 
              required 
              defaultValue=""
              sx={{ minWidth: 200 }}
            >
              {docenteOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>
        {/* Botones de acción del formulario */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 3 }}>
          {mensaje.text && <Typography sx={{ mr: 'auto', color: `${mensaje.type}.main` }}>{mensaje.text}</Typography>}
          <Button onClick={onClose} disabled={isPending}>Cancelar</Button>
          <Button type="submit" variant="contained" sx={{ ml: 1 }} disabled={isPending}>
            {isPending ? 'Asignando...' : 'Asignar'}
          </Button>
        </Box>
      </Box>
    </ModalGenerico>
  );
}