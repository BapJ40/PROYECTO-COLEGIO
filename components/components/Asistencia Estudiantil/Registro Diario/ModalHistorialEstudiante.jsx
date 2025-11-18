// components/Asistencia Estudiantil/Registro Diario/ModalHistorialEstudiante.jsx (VERSIÓN DE SOLO LECTURA)
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Box, Typography, Button } from '@mui/material';
import ModalGenerico from '../../Componente generico/ModalGenerico';
import SelectorMesAno from '../Registro Mensual/BotonMesAno';
import TablaRegistroMensual from '../Registro Mensual/TablaRegistoMensual';
import { format, getDaysInMonth, isWeekend } from 'date-fns';
import ModalVerDetallesDia from '../Reporte/ModalVerDetallesDia';

// Función de ayuda para fechas (la mantenemos)
const toLocalDateString = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function ModalHistorialEstudiante({ open, onClose, persona, asistenciasCompletas, vistaProfesor = false }) {
  // --- ESTADO SIMPLIFICADO ---
  // Solo necesitamos la fecha y los datos de la tabla.
  const [fecha, setFecha] = useState(new Date());
  const [asistenciasTabla, setAsistenciasTabla] = useState([]);

  // --- ESTADO COMPLETO ---
  const [detalleModalOpen, setDetalleModalOpen] = useState(false);
  const [detalleSeleccionado, setDetalleSeleccionado] = useState(null);

  // --- MANEJADORES DE EVENTOS ---
  const handleVerDetalleClick = (asistenciaDia, fila, dia) => {
    setDetalleSeleccionado({
      asistenciaDia,
      nombrePersona: fila.nombre,
      fecha: new Date(fecha.getFullYear(), fecha.getMonth(), dia).toISOString(),
    });
    setDetalleModalOpen(true);
  };

  // Pre-procesamos las asistencias (sin cambios)
  const asistenciasMapeadas = useMemo(() => {
    if (!asistenciasCompletas || !persona) return {};
    return asistenciasCompletas
      .filter(a => a.persona_cedula === persona.cedula)
      .reduce((acc, asistencia) => {
        const fechaKey = toLocalDateString(asistencia.fecha);
        acc[fechaKey] = asistencia;
        return acc;
      }, {});
  }, [asistenciasCompletas, persona]);

  // Construimos la tabla (sin cambios)
  useEffect(() => {
    if (!persona) return;
    const diasHabiles = [];
    for (let i = 1; i <= getDaysInMonth(fecha); i++) {
      const dia = new Date(fecha.getFullYear(), fecha.getMonth(), i);
      if (!isWeekend(dia)) diasHabiles.push(i);
    }
    let fila = { ...persona };
    diasHabiles.forEach(dia => {
      const fechaKey = toLocalDateString(new Date(fecha.getFullYear(), fecha.getMonth(), dia));
      const asistenciaDia = asistenciasMapeadas[fechaKey];
      fila[`dia_${dia}`] = asistenciaDia || { status: '', observacion: '', asistencias_detalles: [] };
    });
    setAsistenciasTabla([fila]);
  }, [persona, fecha, asistenciasMapeadas]);

  // --- ¡HEMOS ELIMINADO TODA LA LÓGICA DE 'handle...', menús y modales anidados! ---
  
  return (
    <ModalGenerico 
      open={open} 
      onClose={onClose} 
      titulo={`Historial de Asistencia - ${persona?.nombre}`}
      sx={{ minWidth: '80vw', maxWidth: '95vw', maxHeight: '90vh' }}
    >
      <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <SelectorMesAno fechaActual={fecha} onFechaChange={setFecha} />
        </Box>
        
        <Box sx={{ mt: 2 }}>
          {/* 
            ¡LA CLAVE! No le pasamos la prop 'onCeldaClick'.
            Al ser 'undefined', la tabla y las celdas no serán interactivas.
          */}
          <TablaRegistroMensual 
            fuenteDeDatos={asistenciasTabla}
            fechaSeleccionada={fecha}
            onVerDetalleClick={!vistaProfesor ? handleVerDetalleClick : undefined}
            vistaProfesor={vistaProfesor}            
            // onCeldaClick={undefined} // <-- Explícitamente no pasamos nada
          />
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, alignItems: 'center' }}>
          <Button onClick={onClose} variant="contained">Cerrar</Button>
        </Box>
      </Box>

      {/* ¡PERO MANTENEMOS EL MODAL DE SOLO LECTURA! */}
      {detalleSeleccionado && (
        <ModalVerDetallesDia
          open={detalleModalOpen}
          onClose={() => setDetalleModalOpen(false)}
          detalle={detalleSeleccionado}
          vistaProfesor={vistaProfesor}
        />
      )}
    </ModalGenerico>
  );
}