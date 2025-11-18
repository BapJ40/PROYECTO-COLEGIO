import React from 'react';
// Importa componentes de Material-UI para la maquetación y el formulario.
import { Box, Button, TextField, Typography, MenuItem } from '@mui/material';
// Importa la función `format` de `date-fns` para formatear fechas.
import { format } from 'date-fns';
// Importa las Server Actions para el CRUD de docentes.
import { agregarDocente, actualizarDocente, borrarDocente } from '@/actions/docenteActions';
// Importa el ícono para el botón de eliminar.
import DeleteIcon from '@mui/icons-material/Delete';

// Opciones estáticas para el selector de estado.
const estadoOptions = [ { value: 'Activo', label: 'Activo' }, { value: 'Inactivo', label: 'Inactivo' } ];

// Componente auxiliar para las filas del formulario.
const FormRow = ({ children }) => (
  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>{children}</Box>
);

/**
 * Componente de formulario para Crear, Actualizar y Eliminar un Docente.
 * @param {object} props - Las props del componente.
 * @param {object} [props.datosAeditar=null] - Los datos del docente a editar.
 * @param {Function} props.onClose - La función para cerrar el modal.
 */
export default function FormularioDocente({ datosAeditar = null, onClose }) {
  // --- GESTIÓN DE ESTADO Y REFERENCIAS ---
  const [isPending, startTransition] = React.useTransition();
  const [mensaje, setMensaje] = React.useState({ text: '', type: 'error' });
  const formRef = React.useRef(null);
  const [errors, setErrors] = React.useState({});

  // `useEffect` para limpiar el formulario cuando cambia el modo.
  React.useEffect(() => {
    formRef.current?.reset();
    setMensaje({ text: '', type: 'error' });
    setErrors({});
  }, [datosAeditar]);

  const validateForm = (formData) => {
    const newErrors = {};
    const cedula = formData.get('cedula');
    const telefono = formData.get('telefono');
    const nombre = formData.get('nombre');
    const apellidos = formData.get('apellidos');
    const email = formData.get('email');
    const fecha_nacimiento = formData.get('fecha_nacimiento');

    if (cedula && (!/^\d+$/.test(cedula) || cedula.length > 8)) {
      newErrors.cedula = 'La cédula solo debe contener números (máx. 8).';
    }
    if (telefono && (!/^\d+$/.test(telefono) || telefono.length > 11)) {
      newErrors.telefono = 'El teléfono solo debe contener números (máx. 11).';
    }
    if (nombre && !/^[\p{L}\s]+$/u.test(nombre)) {
      newErrors.nombre = 'El nombre solo debe contener letras y espacios.';
    }
    if (apellidos && !/^[\p{L}\s]+$/u.test(apellidos)) {
      newErrors.apellidos = 'Los apellidos solo deben contener letras y espacios.';
    }
    // Validación simple de email
    if (email && !/\S+@\S+\.\S+/.test(email)) {
        newErrors.email = 'El formato del correo electrónico es inválido.';
    }
    if (!fecha_nacimiento) {
      newErrors.fecha_nacimiento = 'La fecha de nacimiento es requerida.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const esEdicion = !!datosAeditar;

  /**
   * Manejador para el envío del formulario. A diferencia de otros formularios,
   * este usa `onSubmit` en lugar de la prop `action`.
   * @param {React.FormEvent<HTMLFormElement>} event - El evento del formulario.
   */
  const handleSubmit = (event) => {
    event.preventDefault(); // Previene la recarga de la página por defecto del navegador.
    const formData = new FormData(event.currentTarget); // Crea un objeto FormData a partir del formulario.
    const data = Object.fromEntries(formData.entries()); // Convierte FormData a un objeto plano (ej: { cedula: '123', nombre: 'Juan' }).

    if (!validateForm(formData)) {
      setMensaje({ text: 'Por favor, corrige los errores en el formulario.', type: 'error' });
      return;
    }

    setMensaje({ text: '', type: 'error' });
    startTransition(async () => {
      // Se selecciona la Server Action a ejecutar y se le pasa el objeto `data`.
      const resultado = esEdicion 
        ? await actualizarDocente(datosAeditar.id, data)
        : await agregarDocente(data);
      
      setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
      if (resultado.success) {
        setTimeout(() => onClose(), 1500);
      }
    });
  };

  /**
   * Manejador para la acción de "Borrar".
   */
  const handleBorrar = () => {
    if (!esEdicion) return;
    const confirmacion = window.confirm(`¿Estás seguro de que quieres eliminar a ${datosAeditar.nombre} ${datosAeditar.apellidos}? Esta acción no se puede deshacer.`);
    if (confirmacion) {
      setMensaje({ text: '', type: 'error' });
      startTransition(async () => {
        const resultado = await borrarDocente(datosAeditar.id);
        setMensaje({ text: resultado.message, type: resultado.success ? 'success' : 'error' });
        if (resultado.success) {
          setTimeout(() => onClose(), 1500);
        }
      });
    }
  };

  // --- RENDERIZADO DEL COMPONENTE (JSX) ---
  return (
    // El formulario se vincula a `handleSubmit` y se le asigna la `ref`.
    <Box component="form" onSubmit={handleSubmit} ref={formRef} noValidate>
      <Typography variant="h6" gutterBottom>Datos Personales</Typography>
      <FormRow>
        <TextField name="cedula" label="Cédula *" fullWidth defaultValue={datosAeditar?.cedula || ''} disabled={esEdicion} 
          error={!!errors.cedula} helperText={errors.cedula} inputProps={{ maxLength: 8, pattern: "\\d*" }}/>
        <TextField name="nombre" label="Nombres *" fullWidth defaultValue={datosAeditar?.nombre || ''} 
          error={!!errors.nombre} helperText={errors.nombre}/>
        <TextField name="apellidos" label="Apellidos *" fullWidth defaultValue={datosAeditar?.apellidos || ''} 
          error={!!errors.apellidos} helperText={errors.apellidos}/>
      </FormRow>
      
      <FormRow>
        {/* Para los inputs de fecha, es necesario formatear el valor de `defaultValue` a 'yyyy-MM-dd'. */}
        <TextField name="fecha_nacimiento" label="Fecha de Nacimiento *" type="date" required fullWidth InputLabelProps={{ shrink: true }} defaultValue={datosAeditar?.fecha_nacimiento ? format(new Date(datosAeditar.fecha_nacimiento), 'yyyy-MM-dd') : ''} 
          error={!!errors.fecha_nacimiento} helperText={errors.fecha_nacimiento}/>
        <TextField name="genero" label="Género" select fullWidth defaultValue={datosAeditar?.genero || ''}>
          <MenuItem value="Masculino">Masculino</MenuItem>
          <MenuItem value="Femenino">Femenino</MenuItem>
        </TextField>
        <TextField name="telefono" label="Teléfono" fullWidth defaultValue={datosAeditar?.telefono || ''} 
          error={!!errors.telefono} helperText={errors.telefono} inputProps={{ maxLength: 11, pattern: "\\d*" }}/>
      </FormRow>

      <FormRow>
        <TextField name="email" label="Correo Electrónico" type="email" required sx={{ flex: 1 }} defaultValue={datosAeditar?.email || ''} 
          error={!!errors.email} helperText={errors.email}/>
        <TextField name="direccion" label="Dirección" multiline rows={1} sx={{ flex: 1.5 }} defaultValue={datosAeditar?.direccion || ''} />
      </FormRow>

      <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>Información Profesional</Typography>
      
      <FormRow>
        <TextField name="titulo_universitario" label="Título Universitario" fullWidth defaultValue={datosAeditar?.titulo_universitario || ''} />
        <TextField name="especialidad" label="Especialidad" fullWidth defaultValue={datosAeditar?.especialidad || ''} />
      </FormRow>
      
      <FormRow>
        <TextField name="fecha_ingreso" label="Fecha de Ingreso *" type="date" fullWidth required InputLabelProps={{ shrink: true }} defaultValue={datosAeditar?.fecha_ingreso ? format(new Date(datosAeditar.fecha_ingreso), 'yyyy-MM-dd') : ''} />
        <TextField name="cargo" label="Cargo" fullWidth defaultValue={datosAeditar?.cargo || ''} />
        <TextField name="estado" label="Estado" select fullWidth defaultValue={datosAeditar?.estado || 'Activo'}>
          {estadoOptions.map((option) => (<MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>))}
        </TextField>
      </FormRow>
      
      {/* --- SECCIÓN DE BOTONES --- */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4 }}>
        {esEdicion ? (
          <Button color="error" startIcon={<DeleteIcon />} onClick={handleBorrar} disabled={isPending}>
            Eliminar Docente
          </Button>
        ) : (
          <div />
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
          {mensaje.text && <Typography sx={{ color: `${mensaje.type}.main` }}>{mensaje.text}</Typography>}
          
          <Button type="submit" variant="contained" disabled={isPending}>
            {isPending ? 'Guardando...' : (esEdicion ? 'Guardar Cambios' : 'Registrar Docente')}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}