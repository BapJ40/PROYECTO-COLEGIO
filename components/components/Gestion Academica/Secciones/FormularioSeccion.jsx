// Importa `useEffect` junto con `React`.
import React from 'react';
// Importa componentes de Material-UI para la maquetación y el formulario.
import { Box, Button, Grid, TextField, Typography, MenuItem } from '@mui/material';
// Importa las Server Actions para agregar y actualizar secciones.
import { agregarSeccion, actualizarSeccion } from '@/actions/academicoActions';

/**
 * Componente de formulario para agregar o editar una Sección Escolar.
 * @param {object} props - Las props del componente.
 * @param {object} [props.datosAeditar=null] - Los datos de la sección a editar.
 * @param {Function} props.onClose - La función para cerrar el modal.
 * @param {Array} props.aniosDisponibles - Lista de años para el selector.
 * @param {Array} props.docentesDisponibles - Lista de docentes para el selector.
 */
export default function FormularioSeccion({ datosAeditar = null, onClose, aniosDisponibles, docentesDisponibles }) {
  // --- GESTIÓN DE ESTADO Y REFERENCIAS ---
  const [isPending, startTransition] = React.useTransition();
  const [mensaje, setMensaje] = React.useState({ text: '', type: 'error' });
  const formRef = React.useRef(null);
  const esEdicion = !!datosAeditar;

  // `useEffect` para limpiar el formulario cuando cambia el modo (de agregar a editar, o entre ediciones).
  React.useEffect(() => {
    formRef.current?.reset(); // Resetea los campos a sus `defaultValue`.
    setMensaje({ text: '', type: 'error' }); // Limpia mensajes de estado.
  }, [datosAeditar]);

  // --- CÁLCULOS MEMORIZADOS PARA LAS OPCIONES DE LOS SELECTORES ---
  const anioOptions = React.useMemo(() => aniosDisponibles.map(a => ({ value: a.id_anio, label: a.nombre })), [aniosDisponibles]);
  const docenteOptions = React.useMemo(() => {
    // Se añade una opción explícita para "Ninguno", lo que permite desasignar un docente guía.
    return [
      { value: '', label: 'Ninguno' },
      ...docentesDisponibles.map(d => ({ value: d.id, label: `${d.nombre} ${d.apellidos}` }))
    ];
  }, [docentesDisponibles]);

  /**
   * Manejador para las acciones de "Guardar" (Crear o Actualizar).
   * @param {FormData} formData - Los datos del formulario.
   */
  const handleAction = (formData) => {
    setMensaje({ text: '', type: 'error' });
    startTransition(async () => {
      // Se selecciona la Server Action a ejecutar dinámicamente.
      const action = esEdicion ? actualizarSeccion.bind(null, datosAeditar.id_seccion) : agregarSeccion;
      const resultado = await action(formData);
      setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
      if (resultado.success) {
        setTimeout(() => onClose(), 1500);
      }
    });
  };

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <Box component="form" action={handleAction} ref={formRef} sx={{ p: 2 }}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField 
            // `key` fuerza a React a recrear este componente si `letra_seccion` cambia,
            // asegurando que `defaultValue` se aplique correctamente.
            key={datosAeditar?.letra_seccion}
            name="letra_seccion" 
            label="Letra de la Sección (ej: A)" 
            required 
            fullWidth
            defaultValue={datosAeditar?.letra_seccion || ''} 
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField 
            key={datosAeditar?.periodo_escolar}
            name="periodo_escolar" 
            label="Período Escolar (ej: 2024-2025)" 
            required 
            fullWidth 
            // Valor por defecto inteligente: si no estamos editando, sugiere el período escolar actual.
            defaultValue={datosAeditar?.periodo_escolar || new Date().getFullYear() + '-' + (new Date().getFullYear() + 1)} 
          />
        </Grid>
       <Grid item xs={12} sm={6}>
          <TextField
            key={`anio-${datosAeditar?.id_seccion}`}
            name="anio_id" 
            label="Año al que Pertenece" 
            select // Lo convierte en un menú desplegable.
            required
            sx={{ minWidth: 240 }}
            defaultValue={datosAeditar?.anio_id || ''}
          >
            {anioOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            key={`docente-${datosAeditar?.id_seccion}`}
            name="docente_guia_id" 
            label="Docente Guía (Opcional)" 
            select
            sx={{ minWidth: 200 }}
            defaultValue={datosAeditar?.docente_guia_id || ''}
          >
            {docenteOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>
      {/* Botones de acción del formulario */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 3 }}>
        {mensaje.text && <Typography sx={{ mr: 'auto', color: `${mensaje.type}.main` }}>{mensaje.text}</Typography>}
        <Button onClick={onClose} disabled={isPending}>Cancelar</Button>
        <Button type="submit" variant="contained" sx={{ ml: 1 }} disabled={isPending}>
          {isPending ? 'Guardando...' : 'Guardar'}
        </Button>
      </Box>
    </Box>
  );
}