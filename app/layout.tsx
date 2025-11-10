// app/layout.tsx

// 1. 'use client' marca este componente como un "Client Component".
// Esto es necesario porque los componentes de MUI que utiliza (como Drawer y List)
// son interactivos y necesitan ejecutarse en el navegador del usuario.
'use client';

import React from 'react';
// Importa el componente Link de Next.js para una navegación rápida del lado del cliente.
import Link from 'next/link';

// --- Imports de Componentes de Material-UI (MUI) ---
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import CssBaseline from '@mui/material/CssBaseline'; // Normaliza los estilos CSS del navegador.
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';

// --- Imports de Iconos de MUI ---
import HomeIcon from '@mui/icons-material/Home';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import GroupsIcon from '@mui/icons-material/Groups';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import ApartmentIcon from '@mui/icons-material/Apartment';

// Importa el ThemeRegistry, un componente personalizado que configura el proveedor de temas de MUI
// para que funcione correctamente con el renderizado del lado del servidor de Next.js.
import ThemeRegistry from '@/components/ThemeRegistry';

// Define el ancho de la barra lateral como una constante para facilitar su mantenimiento.
const drawerWidth = 240;

// Define la estructura del menú de navegación de forma declarativa.
// Esto hace que sea muy fácil añadir, quitar o reordenar elementos del menú en el futuro.
const opciones = [
    { text: 'Inicio', icon: <HomeIcon />, link: '/' },
    { text: 'Gestion de Docentes', icon: <GroupsIcon />, link: '/gestion-docentes' },
    { text: 'Asistencias Docentes', icon: <GroupAddIcon />, link: '/asistencia-docentes' },
    { text: 'Gestion Estudiantil', icon: <GroupsIcon />, link: '/gestion-estudiantes' },
    { text: 'Asistencia Estudiantil', icon: <PersonAddAlt1Icon />, link: '/asistencia-estudiantil' },
    { text: 'Gestion Academica', icon: <ApartmentIcon />, link: '/gestion-academica' },
];

/**
 * El Layout Raíz de la aplicación.
 * @param {object} props - Las props del componente.
 * @param {React.ReactNode} props.children - El contenido de la página actual que se renderizará.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // El layout es responsable de renderizar las etiquetas <html> y <body>.
    <html lang="es">
      <body>
        {/* ThemeRegistry envuelve toda la aplicación para proveer el tema de MUI. */}
        <ThemeRegistry>
          {/* El Box principal utiliza display: 'flex' para colocar la barra lateral y el contenido principal uno al lado del otro. */}
          <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            {/* La barra de aplicación superior. Su ancho se calcula para no superponerse con la barra lateral. */}
            <AppBar
              position="fixed"
              sx={{ width: `calc(100% - ${drawerWidth}px)`, ml: `${drawerWidth}px` }}
            >
              {/* Actualmente está vacía, pero aquí podrías poner un título de página o un menú de usuario. */}
            </AppBar>
            {/* La barra de navegación lateral (Drawer). */}
            <Drawer
              sx={{
                width: drawerWidth,
                flexShrink: 0,
                '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
              }}
              variant="permanent" // 'permanent' significa que siempre está visible.
              anchor="left"       // Aparece en el lado izquierdo.
            >
              {/* La cabecera de la barra lateral con el logo y el nombre de la institución. */}
              <Toolbar>
                <ApartmentIcon sx={{ mr: 1 }}/>
                <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}> 
                    UNEXCA
                </Typography>
              </Toolbar>
              <Divider />
              {/* La lista de enlaces de navegación. */}
              <List sx={{ p: 0 }}>
                {/* Se itera sobre el array 'opciones' para crear cada elemento del menú dinámicamente. */}
                {opciones.map(item => (
                  <ListItem key={item.text} disablePadding>
                    {/* ¡Esta es la parte clave para la navegación! */}
                    {/* Le decimos al botón de MUI que use el componente 'Link' de Next.js. */}
                    {/* Esto asegura una navegación rápida y sin recargar la página completa. */}
                    <ListItemButton component={Link} href={item.link}>
                      <ListItemIcon>{item.icon}</ListItemIcon>
                      <ListItemText primary={item.text} />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Drawer>
            {/* El contenedor para el contenido principal de la página. */}
            <Box
              component="main" // Etiqueta semántica <main>.
              // `flexGrow: 1` hace que este contenedor ocupe todo el espacio restante.
              sx={{ flexGrow: 1, bgcolor: 'background.default', m: 0, p: 0, paddingLeft: 2 }}
            >
              {/* Aquí es donde Next.js inyectará el contenido del archivo `page.tsx` correspondiente a la ruta actual. */}
              {children}
            </Box>
          </Box>
        </ThemeRegistry>
      </body>
    </html>
  );
}