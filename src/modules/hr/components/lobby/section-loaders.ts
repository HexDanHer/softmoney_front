/** Descarga diferida de cada sección; permite precargarla antes de mostrarla. */
export const hrSectionLoaders = {
  'historia-laboral': () => import('@/modules/hr/components/lobby/historia-laboral'),
  'hoja-de-vida': () => import('@/modules/hr/components/lobby/personal-retirado'),
  'evaluacion-desempeno': () => import('@/modules/hr/components/lobby/performance-evaluation'),
  'mapa-conocimiento': () => import('@/modules/hr/components/lobby/knowledge-map'),
  'incapacidades': () => import('@/modules/hr/components/lobby/incapacities'),
  'permisos': () => import('@/modules/hr/components/lobby/permissions'),
  'perfil': () => import('@/modules/hr/components/lobby/my-profile'),
}
