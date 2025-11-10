import React from 'react';
// Importa el componente de modal genérico que proporciona la estructura base.
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa el componente Box de Material-UI para maquetación.
import { Box } from '@mui/material';
// Importa el componente que contiene los campos del formulario de estudiante.
import InputsModales from './InputsModales';

/**
 * Un componente modal específico para agregar o editar un estudiante.
 * Actúa como un "envoltorio" que combina el ModalGenerico con el formulario de inputs.
 * @param {object} props - Las props del componente.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - La función para cerrar el modal.
 * @param {number|null} [props.seccionSeleccionadaId=null] - El ID de la sección actual (contexto) para asignar a nuevos estudiantes.
 * @param {object|null} [props.datosAeditar=null] - Los datos del estudiante a editar. Si es nulo, el modal está en modo "agregar".
 */
export default function ModalAgregarEstudiante({ open, onClose, seccionSeleccionadaId = null, datosAeditar = null }) {
  return (
    // Se renderiza el componente ModalGenerico.
    // Se le pasan las props `open` y `onClose` para controlar su estado.
    // El título es dinámico: cambia dependiendo de si se están editando datos o agregando un nuevo estudiante.
    <ModalGenerico open={open} onClose={onClose} titulo={datosAeditar ? "Editar Estudiante" : "Agregar Nuevo Estudiante"}>
      {/* 
        El contenido que se coloca aquí dentro se pasa como la prop `children` a ModalGenerico.
      */}
      <Box>
        {/* 
          Se renderiza el componente que contiene el formulario.
          - `datosAeditar`: Se le pasan los datos del estudiante para poblar el formulario en modo "editar".
          - `onClose`: Se le pasa la función para que el formulario pueda cerrar el modal después de una operación exitosa.
          - `seccionSeleccionadaId`: Se le pasa el ID de la sección para que el formulario sepa a dónde asignar un nuevo estudiante.
        */}
        <InputsModales datosAeditar={datosAeditar} onClose={onClose} seccionSeleccionadaId={seccionSeleccionadaId} />
      </Box>
    </ModalGenerico>
  )
}