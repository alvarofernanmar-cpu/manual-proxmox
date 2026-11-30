# Introducción a Proxmox VE

**Proxmox Virtual Environment (Proxmox VE)** es una plataforma de virtualización de código abierto pensada para entornos corporativos. Se instala directamente sobre el servidor físico (es un **hipervisor de tipo 1**) y permite gestionar desde una única interfaz web dos tecnologías de virtualización:

- **KVM/QEMU**: máquinas virtuales completas, cada una con su propio sistema operativo y kernel (Windows, Linux, BSD…).
- **LXC**: contenedores de sistema Linux que comparten el kernel del anfitrión y consumen muchos menos recursos.

![Arquitectura de un nodo Proxmox VE](/capturas/arquitectura.svg)

## ¿Por qué usarlo en una empresa?

| Característica | Ventaja para la empresa |
| --- | --- |
| Sin coste de licencias | Reduce el gasto frente a soluciones propietarias |
| Clúster y alta disponibilidad (HA) | Si un nodo cae, las VMs se reinician en otro |
| Migración en vivo | Mover VMs entre nodos sin apagarlas |
| Copias de seguridad integradas | `vzdump` y Proxmox Backup Server |
| Almacenamiento flexible | ZFS, LVM, NFS, iSCSI y Ceph |
| Cortafuegos integrado | Reglas por centro de datos, nodo o VM |

## Conceptos clave

<div class="dos-columnas">
  <img src="/capturas/vm-vs-lxc.svg" alt="Comparativa entre máquina virtual y contenedor LXC">
  <div>
    <h3>Máquina virtual frente a contenedor</h3>
    <p>Una <strong>máquina virtual</strong> emula un ordenador completo: tiene BIOS/UEFI, discos y tarjeta de red virtuales y arranca su propio kernel. Es la opción adecuada para ejecutar Windows o cuando se necesita un aislamiento total.</p>
    <p>Un <strong>contenedor LXC</strong>, en cambio, solo empaqueta las aplicaciones y bibliotecas y usa el kernel del anfitrión Proxmox. Por eso arranca en segundos y ocupa una fracción de la memoria, aunque solo puede ejecutar distribuciones Linux.</p>
    <p>En una infraestructura corporativa lo habitual es <strong>combinar ambos</strong>: VMs para controladores de dominio o aplicaciones críticas y contenedores para servicios ligeros como servidores web, DNS o bases de datos.</p>
  </div>
</div>

::: info Terminología
- **Nodo**: cada servidor físico con Proxmox VE instalado.
- **Centro de datos (Datacenter)**: el conjunto de nodos que forman un clúster.
- **VMID**: número único que identifica cada VM o contenedor (por ejemplo, `100`).
- **Almacenamiento (storage)**: lugar donde se guardan discos, ISOs, plantillas y copias.
:::

## Requisitos de hardware

- CPU de 64 bits con extensiones de virtualización **Intel VT-x** o **AMD-V** activadas en la BIOS.
- Mínimo 2 GB de RAM para el sistema (recomendado 8 GB o más, según el número de VMs).
- Disco SSD para el sistema y almacenamiento adicional para las máquinas.
- Al menos una tarjeta de red (recomendadas dos para separar gestión y tráfico de VMs).

Para comprobar si la CPU soporta virtualización desde cualquier Linux:

```bash
# Si el resultado es mayor que 0, la CPU soporta virtualización
egrep -c '(vmx|svm)' /proc/cpuinfo
```

En la siguiente página veremos cómo [instalar el hipervisor](./instalacion).
