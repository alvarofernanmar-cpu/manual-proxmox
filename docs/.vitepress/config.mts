import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: 'es-ES',
  title: 'Manual Proxmox VE',
  description:
    'Manual de Virtualización Corporativa con Proxmox VE: creación de hipervisores, máquinas virtuales y contenedores LXC.',
  base: '/manual-proxmox/',
  lastUpdated: true,
  head: [['link', { rel: 'icon', href: '/manual-proxmox/capturas/logo.svg' }]],

  themeConfig: {
    logo: '/capturas/logo.svg',

    nav: [
      { text: 'Inicio', link: '/' },
      { text: 'Guía', link: '/guia/introduccion' },
      { text: 'Práctica', link: '/practica/maquinas-virtuales' },
      {
        text: 'Recursos',
        items: [
          { text: 'Documentación oficial', link: 'https://pve.proxmox.com/pve-docs/' },
          { text: 'Descargar Proxmox VE', link: 'https://www.proxmox.com/en/downloads' }
        ]
      }
    ],

    sidebar: [
      {
        text: '1. Fundamentos',
        collapsed: false,
        items: [
          { text: 'Introducción a Proxmox VE', link: '/guia/introduccion' },
          { text: 'Instalación del hipervisor', link: '/guia/instalacion' }
        ]
      },
      {
        text: '2. Virtualización en la práctica',
        collapsed: false,
        items: [
          { text: 'Máquinas virtuales (KVM)', link: '/practica/maquinas-virtuales' },
          { text: 'Contenedores LXC', link: '/practica/contenedores-lxc' }
        ]
      }
    ],

    outline: { level: [2, 3], label: 'En esta página' },
    docFooter: { prev: 'Anterior', next: 'Siguiente' },
    lastUpdatedText: 'Última actualización',
    returnToTopLabel: 'Volver arriba',
    sidebarMenuLabel: 'Menú',
    darkModeSwitchLabel: 'Tema',

    search: { provider: 'local' },

    socialLinks: [{ icon: 'github', link: 'https://github.com/alvarofernanmar-cpu/manual-proxmox' }],

    footer: {
      message: 'Trabajo académico de Alvaro Fernández Martínez.',
      copyright: 'Proxmox® es una marca registrada de Proxmox Server Solutions GmbH.'
    }
  }
})
