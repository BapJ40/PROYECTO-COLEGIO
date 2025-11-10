import React from 'react';
// Importa el componente Box de Material-UI para maquetación.
import { Box } from '@mui/material';
// Importa el componente de modal genérico, que proporciona la estructura base.
import ModalGenerico from '../../Componente generico/ModalGenerico';
// Importa el componente que contiene los campos del formulario.
import InputsModales from '../../Gestion Estudiantes/Modales/InputsModales';

/**
 * Un componente modal específico para agregar nuevo personal (docentes).
 * Actúa como un "envoltorio" que combina el ModalGenerico con el formulario de inputs.
 * @param {object} props - Las props del componente.
 * @param {boolean} props.open - Controla si el modal está visible.
 * @param {Function} props.onClose - La función para cerrar el modal.
 */
export default function ModalAgregarPersonal({ open, onClose }) {
  return (
    // Se renderiza el componente ModalGenerico.
    // Se le pasan las props `open`, `onClose` y `titulo` para configurarlo.
    <ModalGenerico open={open} onClose={onClose} titulo="AGREGAR DOCENTE">
        {/*
          El contenido que se coloca aquí dentro se pasa como la prop `children`
          a ModalGenerico y se renderiza en el cuerpo del modal.
        */}
        <Box sx={{ p: 1 }}>
            {/* 
              Se renderiza el componente que contiene el formulario.
              Se le pasa la prop `vistaProfesor={true}` para que se configure
              y muestre los campos específicos para un docente.
            */}
            <InputsModales vistaProfesor={true}/>
        </Box>
    </ModalGenerico>
  )
}