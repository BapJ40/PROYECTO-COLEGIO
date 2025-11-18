import React from 'react';
// Importa componentes de Material-UI para la maquetación y el formulario.
import { Box, Button, Typography, MenuItem, TextField } from '@mui/material';
// Importa la función `format` de `date-fns` para formatear fechas.
import { format, getTime } from 'date-fns';
// Importa las Server Actions relacionadas con los estudiantes.
import { agregarEstudiante, asignarSeccionEstudiante, actualizarEstudiante  } from '@/actions/estudianteActions';

// Opciones estáticas para el selector de género.
const generoOptions = [
  { value: 'Femenino', label: 'Femenino' },
  { value: 'Masculino', label: 'Masculino' },
];

// Componente auxiliar para las filas del formulario.
const FormRow = ({ children }) => (
  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>{children}</Box>
);

/**
 * Componente de formulario para Crear y Actualizar datos de Estudiantes (y potencialmente Docentes).
 * @param {object} props - Las props del componente.
 * @param {object} [props.datosAeditar=null] - Los datos del estudiante a editar.
 * @param {boolean} [props.vistaProfesor=false] - Flag para adaptar la UI (oculta campos de representante).
 * @param {Function} props.onClose - La función para cerrar el modal.
 * @param {number|null} [props.seccionSeleccionadaId=null] - El ID de la sección actual (contexto) para asignar a nuevos estudiantes.
 */
export default function InputsModales( { datosAeditar = null, vistaProfesor = false, onClose, seccionSeleccionadaId = null } ) {
  // --- GESTIÓN DE ESTADO Y REFERENCIAS ---
  const [isPending, startTransition] = React.useTransition();
  const [mensaje, setMensaje] = React.useState({ text: '', type: 'error' });
  const formRef = React.useRef(null); 
  const [errors, setErrors] = React.useState({});

  React.useEffect(() => {
    formRef.current?.reset();
    setMensaje({ text: '', type: 'error' });
    setErrors({});
  }, [datosAeditar]);

  // --- NUEVA FUNCIÓN DE VALIDACIÓN EN EL CLIENTE ---
  const validateForm = (formData) => {
    const newErrors = {};
    const cedula = formData.get('cedula');
    const telefono = formData.get('telefono');
    const telefono_representante = formData.get('telefono_representante');
    const nombre = formData.get('nombre');
    const apellidos = formData.get('apellidos');
    const nombre_representante = formData.get('nombre_representante');
    const fecha_nacimiento = formData.get('fecha_nacimiento');

    // Validación de Cédula
    if (cedula && (!/^\d+$/.test(cedula) || cedula.length > 8)) {
      newErrors.cedula = 'La cédula solo debe contener números (máx. 8).';
    }

    // Validación de Teléfonos
    if (telefono && (!/^\d+$/.test(telefono) || telefono.length > 11)) {
      newErrors.telefono = 'El teléfono solo debe contener números (máx. 11).';
    }
    if (telefono_representante && (!/^\d+$/.test(telefono_representante) || telefono_representante.length > 11)) {
      newErrors.telefono_representante = 'El teléfono solo debe contener números (máx. 11).';
    }
    if (!fecha_nacimiento) {
      newErrors.fecha_nacimiento = 'La fecha de nacimiento es requerida.';
    }
    // Validación de Nombres y Apellidos
    if (nombre && !/^[\p{L}\s]+$/u.test(nombre)) {
      newErrors.nombre = 'El nombre solo debe contener letras y espacios.';
    }
    if (apellidos && !/^[\p{L}\s]+$/u.test(apellidos)) {
      newErrors.apellidos = 'Los apellidos solo deben contener letras y espacios.';
    }
    if (nombre_representante && !/^[\p{L}\s]+$/u.test(nombre_representante)) {
      newErrors.nombre_representante = 'El nombre solo debe contener letras y espacios.';
    }

    setErrors(newErrors);
    // El formulario es válido si no hay errores
    return Object.keys(newErrors).length === 0;
  };

  const esEdicion = !!datosAeditar;

  /**
   * Manejador para el envío del formulario. Orquesta las llamadas a las Server Actions.
   * @param {React.FormEvent<HTMLFormElement>} event - El evento del formulario.
   */
  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());

    // ¡VALIDAMOS ANTES DE ENVIAR!
    if (!validateForm(formData)) {
      setMensaje({ text: 'Por favor, corrige los errores en el formulario.', type: 'error' });
      return;
    }

    startTransition(async () => {
      if (esEdicion) {
        // --- Lógica de Edición ---
        const resultadoEdicion = await actualizarEstudiante(datosAeditar.cedula, data);
        setMensaje({ text: resultadoEdicion.message, type: resultadoEdicion.success ? 'success' : 'error' });
        if (resultadoEdicion.success) {
          setTimeout(() => onClose(), 1500);
        }
      } else {
        // --- Lógica de Creación (con dos pasos) ---
        // 1. Llama a la Server Action para crear el estudiante.
        const resultadoCreacion = await agregarEstudiante(data);
        
        if (resultadoCreacion.success) {
          const cedulaNuevoEstudiante = data.cedula;
          // Determina el ID de la sección a la que se debe asignar el nuevo estudiante.
          const seccionParaAsignar = data.seccion_actual_id || seccionSeleccionadaId;

          // 2. Si hay una sección para asignar, llama a la segunda Server Action.
          if (seccionParaAsignar) {
            await asignarSeccionEstudiante(cedulaNuevoEstudiante, parseInt(seccionParaAsignar, 10));
          }
          
          setMensaje({ text: "Estudiante agregado con éxito.", type: 'success' });
          formRef.current?.reset();
          setTimeout(() => onClose(), 1500);
        } else {
          setMensaje({ text: resultadoCreacion.message, type: 'error' });
        }
      }
    });
  };

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    <Box component="form" onSubmit={handleSubmit} ref={formRef} noValidate>
      <Typography variant="h6" gutterBottom>Datos Personales</Typography>
       <FormRow>
        <TextField name="cedula" label="Cédula *" fullWidth defaultValue={datosAeditar?.cedula || ''} disabled={esEdicion} 
        error={!!errors.cedula} helperText={errors.cedula} inputProps={{ maxLength: 8, pattern: "\\d*" }} />
        <TextField name="nombre" label="Nombres *" fullWidth defaultValue={datosAeditar?.nombre || ''} 
        error={!!errors.nombre} helperText={errors.nombre} />
        <TextField name="apellidos" label="Apellidos *" fullWidth defaultValue={datosAeditar?.apellidos || ''} 
        error={!!errors.apellidos} helperText={errors.apellidos} />
      </FormRow>

      <FormRow>
        <TextField name="fecha_nacimiento" label="Fecha de Nacimiento" type="date" required fullWidth InputLabelProps={{ shrink: true }} defaultValue={datosAeditar?.fecha_nacimiento ? format(new Date(datosAeditar.fecha_nacimiento), 'yyyy-MM-dd') : ''} 
        error={!!errors.fecha_nacimiento} helperText={errors.fecha_nacimiento} />
        <TextField name="genero" label="Género" select fullWidth defaultValue={datosAeditar?.genero || ''}>
          <MenuItem value=""><em>Ninguno</em></MenuItem>
          {generoOptions.map((option) => (<MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>))}
        </TextField>
        <TextField name="telefono" label="Teléfono" fullWidth defaultValue={datosAeditar?.telefono || ''} error={!!errors.telefono} helperText={errors.telefono} inputProps={{ maxLength: 11, pattern: "\\d*" }} />
      </FormRow>

      <FormRow>
        <TextField name="direccion" label="Dirección" multiline rows={2} sx={{ flex: 2 }} defaultValue={datosAeditar?.direccion || ''} />
        <TextField name="email" label="Correo Electrónico" type="email" sx={{ flex: 1 }} defaultValue={datosAeditar?.email || ''} />
      </FormRow>

      {/* 
        Si estamos en modo edición, se añade un campo oculto al formulario.
        Esto asegura que `seccion_actual_id` se envíe con los datos del formulario
        durante la actualización, sin necesidad de mostrar un selector al usuario.
      */}
      {datosAeditar && (<input type="hidden" name="seccion_actual_id" value={datosAeditar.seccion_actual_id || ''} />)}

      {/* --- RENDERIZADO CONDICIONAL DE DATOS DEL REPRESENTANTE --- */}
      {/* Esta sección del formulario solo aparece si NO es la vista de profesor. */}
      {!vistaProfesor && (
        <>
          <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>Datos del Representante</Typography>
          <FormRow>
            <TextField name="nombre_representante" label="Nombre del Representante" fullWidth defaultValue={datosAeditar?.nombre_representante || ''} 
            error={!!errors.nombre_representante} helperText={errors.nombre_representante} />
            <TextField name="cedula_representante" label="Cédula del Representante" fullWidth defaultValue={datosAeditar?.cedula_representante || ''} />
            <TextField name="telefono_representante" label="Teléfono del Representante" fullWidth defaultValue={datosAeditar?.telefono_representante || ''} error={!!errors.telefono_representante} helperText={errors.telefono_representante} inputProps={{ maxLength: 11, pattern: "\\d*" }} />
          </FormRow>
        </>
      )}
      
      {/* Botones de acción del formulario */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 3, mb: 2 }}>
        {mensaje.text && <Typography sx={{ mb: 2, color: `${mensaje.type}.main` }}>{mensaje.text}</Typography>}
        <Button type="submit" fullWidth variant="contained" disabled={isPending}>
          {isPending ? 'Guardando...' : (datosAeditar ? 'Guardar Cambios' : 'Registrar Estudiante')}
        </Button>
      </Box>
    </Box>
  );
}