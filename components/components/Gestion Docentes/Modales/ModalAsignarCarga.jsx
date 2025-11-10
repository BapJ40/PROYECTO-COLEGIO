// 'use client' indica que este es un Client Component, necesario para los hooks de React.
'use client';

// Importa los hooks necesarios de React y los componentes de Material-UI.
import React, { useState, useMemo, useTransition, useEffect, useRef } from 'react';
import { Box, Button, Grid, Typography, MenuItem, TextField } from '@mui/material';
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa la Server Action para asignar la carga.
import { asignarCarga } from '@/actions/academicoActions';

/**
 * Un modal que contiene un formulario para asignar una carga académica a un docente específico.
 * @param {object} props - Las props del componente.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - Función para cerrar el modal.
 * @param {object} props.docente - El objeto del docente al que se le asignará la carga.
 * @param {Array} props.aniosDisponibles - Lista de años para el selector.
 * @param {Array} props.seccionesDisponibles - Lista de secciones para el selector.
 * @param {Array} props.materiasDisponibles - Lista de materias para el selector.
 */
export default function ModalAsignarCarga({ 
  open, 
  onClose, 
  docente, 
  aniosDisponibles, 
  seccionesDisponibles, 
  materiasDisponibles 
}) {
  // --- GESTIÓN DE ESTADO Y REFERENCIAS ---
  const [isPending, startTransition] = useTransition();
  const [mensaje, setMensaje] = useState({ text: '', type: 'error' });
  const formRef = useRef(null);
  
  // Estado local SOLO para el filtro de año, que controla el selector de sección.
  const [anio, setAnio] = useState('');

  // `useEffect` para resetear el estado del formulario cada vez que el modal se abre.
  useEffect(() => {
    if (open) {
      setAnio(''); // Resetea el selector de año.
      setMensaje({ text: '', type: 'error' }); // Limpia mensajes.
      formRef.current?.reset(); // Resetea los campos no controlados del formulario.
    }
  }, [open]); // Se ejecuta solo cuando la prop `open` cambia.

  // --- CÁLCULOS MEMORIZADOS PARA LAS OPCIONES DE LOS SELECTORES ---
  const anioOptions = useMemo(() => aniosDisponibles.map(a => ({ value: a.id_anio, label: a.nombre })), [aniosDisponibles]);
  const seccionOptions = useMemo(() => {
    if (!anio) return [];
    return seccionesDisponibles
      .filter(s => s.anio_id === anio)
      .map(s => ({ value: s.id_seccion, label: `Sección ${s.letra_seccion} (${s.periodo_escolar})` }));
  }, [anio, seccionesDisponibles]);
  const materiaOptions = useMemo(() => materiasDisponibles.map(m => ({ value: m.id_materia, label: m.nombre })), [materiasDisponibles]);

  /**
   * Manejador para la acción de enviar el formulario.
   * @param {FormData} formData - Datos del formulario.
   */
  const handleAction = (formData) => {
    // --- MANIPULACIÓN DE FORMDATA ---
    // Antes de enviar los datos, se añade el ID del docente al objeto FormData.
    // Esto es necesario porque el ID del docente viene de una prop, no de un campo del formulario.
    formData.append('docente_id', docente.id);

    setMensaje({ text: '', type: 'error' });
    startTransition(async () => {
      const resultado = await asignarCarga(formData);
      setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
      if (resultado.success) {
        setTimeout(() => onClose(), 1500);
      }
    });
  };

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <ModalGenerico open={open} onClose={onClose} titulo={`Asignar Carga a ${docente?.nombre}`}>
      <Box component="form" action={handleAction} ref={formRef} sx={{ p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            {/* El selector de Año es "controlado" por React para que el selector de Sección pueda reaccionar a sus cambios. */}
            <TextField label="Año" select sx={{minWidth : 100}} value={anio} fullWidth onChange={(e) => setAnio(e.target.value)}>
              <MenuItem value=""><em>Seleccione Año</em></MenuItem>
              {anioOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            {/* El selector de Sección es "no controlado". Su valor es leído directamente del DOM en el envío. */}
            <TextField name="seccion_id" label="Sección" select sx={{minWidth : 100}} fullWidth required disabled={!anio} defaultValue="">
              <MenuItem value=""><em>Seleccione Sección</em></MenuItem>
              {seccionOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            {/* El selector de Materia también es "no controlado". */}
            <TextField name="materia_id" label="Materia" select sx={{minWidth : 100}} fullWidth required defaultValue="">
              <MenuItem value=""><em>Seleccione Materia</em></MenuItem>
              {materiaOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>
        {/* Botones de acción del formulario. */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', p: 2, pt: 3, gap: 2 }}>
          {mensaje.text && <Typography sx={{ mr: 'auto', color: `${mensaje.type}.main` }}>{mensaje.text}</Typography>}
          <Button onClick={onClose} disabled={isPending}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={isPending || !anio}>
            {isPending ? 'Asignando...' : 'Asignar'}
          </Button>
        </Box>
      </Box>
    </ModalGenerico>
  );
}