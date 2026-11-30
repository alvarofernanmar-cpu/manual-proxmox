# Máquinas virtuales (KVM)

Las máquinas virtuales de Proxmox VE usan **KVM/QEMU** y pueden ejecutar cualquier sistema operativo x86-64. En este capítulo crearemos una VM con Ubuntu Server, tanto desde la interfaz web como desde la consola.

## 1. Subir la ISO del sistema operativo

En la interfaz web: *pve01 → local → Imágenes ISO → Subir*. También se puede descargar directamente en el servidor:

```bash
cd /var/lib/vz/template/iso/
wget https://releases.ubuntu.com/24.04/ubuntu-24.04.1-live-server-amd64.iso
```

## 2. Crear la VM desde el asistente

<div class="dos-columnas">
  <img src="/capturas/interfaz-web.svg" alt="Interfaz web de Proxmox VE con el botón Crear VM">
  <div>
    <h3>Asistente «Crear VM»</h3>
    <p>Pulsa el botón <strong>Crear VM</strong> en la esquina superior derecha. El asistente se divide en pestañas:</p>
    <ol>
      <li><strong>General</strong>: nodo, VMID (por ejemplo <code>101</code>) y nombre.</li>
      <li><strong>SO</strong>: ISO de instalación y tipo de sistema invitado.</li>
      <li><strong>Sistema</strong>: BIOS/UEFI, chipset <code>q35</code> y agente QEMU.</li>
      <li><strong>Discos</strong>: almacenamiento, tamaño y bus <em>VirtIO SCSI</em>.</li>
      <li><strong>CPU</strong> y <strong>Memoria</strong>: núcleos y RAM asignada.</li>
      <li><strong>Red</strong>: puente <code>vmbr0</code> y modelo <em>VirtIO</em>.</li>
    </ol>
    <p>Al confirmar, arranca la VM y abre la <strong>Consola</strong> (noVNC) para instalar el sistema como en un equipo físico.</p>
  </div>
</div>

::: tip Rendimiento
Usa siempre controladores **VirtIO** para disco y red y tipo de CPU `host` si no vas a migrar entre servidores con procesadores distintos. En Windows necesitarás la ISO de controladores *virtio-win*.
:::

## 3. Crear la VM desde la línea de comandos

La herramienta `qm` permite automatizar todo el proceso:

```bash
# Crear la VM 101 con 2 núcleos, 4 GB de RAM y disco de 32 GB
qm create 101 \
  --name ubuntu-web \
  --memory 4096 \
  --cores 2 --cpu host \
  --net0 virtio,bridge=vmbr0 \
  --scsihw virtio-scsi-single \
  --scsi0 local-lvm:32 \
  --cdrom local:iso/ubuntu-24.04.1-live-server-amd64.iso \
  --ostype l26 \
  --agent enabled=1

# Arrancar y comprobar el estado
qm start 101
qm list
```

## 4. Operaciones habituales

```bash
qm shutdown 101          # Apagado ordenado
qm snapshot 101 antes-actualizar --description "Antes de apt upgrade"
qm rollback 101 antes-actualizar
qm clone 101 102 --name ubuntu-web-02 --full
qm migrate 101 pve02 --online   # Migración en vivo (requiere clúster)
```

### Convertir en plantilla

Una vez instalada y configurada, una VM puede convertirse en **plantilla** para desplegar nuevas máquinas idénticas en segundos:

```bash
qm template 101
qm clone 101 110 --name web-produccion
```

::: warning Las instantáneas no son copias de seguridad
Una *snapshot* vive en el mismo almacenamiento que la VM: si el disco falla, se pierden ambas. Programa copias reales desde *Centro de datos → Copia de seguridad* o con `vzdump`:

```bash
vzdump 101 --storage local --mode snapshot --compress zstd
```
:::

En el último capítulo veremos la alternativa ligera: los [contenedores LXC](./contenedores-lxc).
