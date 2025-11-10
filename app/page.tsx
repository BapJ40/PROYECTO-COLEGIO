// app/page.tsx

// Importa el componente 'Inicio', que probablemente sea un Client Component ('use client')
// encargado de renderizar el contenido principal y la interfaz de la página de inicio.
// La ruta de importación debe ser precisa para que Next.js pueda localizar el archivo.
import Inicio from '@/components/components/Inicio'; 

/**
 * Componente de página para la ruta raíz ('/') de la aplicación.
 * Este es el punto de entrada principal de tu sitio web.
 */
export default function HomePage() {
  
  // En este momento, el componente es muy simple y solo renderiza el componente 'Inicio'.
  // Sin embargo, al ser un Server Component, tiene el potencial de realizar tareas del lado del servidor.
  
  // Por ejemplo, aquí es donde más tarde podrías llamar a Prisma para obtener datos 
  // que se mostrarán en un dashboard o panel de control en la página de inicio, como:
  // const totalEstudiantes = await prisma.estudiantes.count();
  // const totalDocentes = await prisma.docentes.count();
  // Y luego pasarlos como props: return <Inicio totalEstudiantes={totalEstudiantes} />;

  // Renderiza el componente 'Inicio', pasándole el control de la interfaz de usuario.
  return <Inicio />;
}