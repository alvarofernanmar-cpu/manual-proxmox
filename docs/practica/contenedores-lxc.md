# Contenedores LXC

Los **contenedores LXC** (Linux Containers) son la forma más ligera de virtualizar en Proxmox VE. Cada contenedor tiene su propio sistema de ficheros, usuarios, procesos y red, pero comparte el kernel del anfitrión.

![Diferencia entre una VM y un contenedor LXC](/capturas/vm-vs-lxc.svg)

## ¿Cuándo usar un contenedor?

| Usar **contenedor LXC** | Usar **máquina virtual** |
| --- | --- |
| Servicios Linux: web, DNS, bases de datos, proxy | Windows u otros sistemas no Linux |
| Se busca máxima densidad y arranque rápido | Se necesita un kernel propio o módulos específicos |
| Entornos de desarrollo y pruebas | Aislamiento total por seguridad o normativa |

## 1. Descargar una plantilla

Proxmox ofrece plantillas oficiales de muchas distribuciones. Desde la consola del nodo:

```bash
# Actualizar el catálogo y listar las plantillas disponibles
pveam update
pveam available --section system | grep debian

# Descargar la plantilla de Debian 12 en el almacenamiento local
pveam download local debian-12-standard_12.7-1_amd64.tar.zst
```

En la interfaz web: *local → Plantillas CT → Plantillas*.

## 2. Crear el contenedor

<div class="dos-columnas">
  <img src="/capturas/arquitectura.svg" alt="Contenedores LXC sobre el kernel del anfitrión">
  <div>
    <h3>Asistente «Crear CT»</h3>
    <p>El botón <strong>Crear CT</strong> abre un asistente parecido al de las VMs:</p>
    <ul>
      <li><strong>General</strong>: CTID, nombre, contraseña de root y clave SSH. Deja marcada la opción <em>Contenedor sin privilegios</em>.</li>
      <li><strong>Plantilla</strong>: la imagen descargada en el paso anterior.</li>
      <li><strong>Discos, CPU y Memoria</strong>: suelen bastar 8 GB, 1 núcleo y 512 MB para un servicio web.</li>
      <li><strong>Red</strong>: puente <code>vmbr0</code> con IP estática o DHCP.</li>
    </ul>
    <p>Como el contenedor no arranca un kernel propio, estará en marcha <strong>en uno o dos segundos</strong>.</p>
  </div>
</div>

El mismo contenedor se puede crear con `pct`:

```bash
pct create 200 local:vztmpl/debian-12-standard_12.7-1_amd64.tar.zst \
  --hostname nginx \
  --cores 1 --memory 512 --swap 512 \
  --rootfs local-lvm:8 \
  --net0 name=eth0,bridge=vmbr0,ip=192.168.1.50/24,gw=192.168.1.1 \
  --unprivileged 1 \
  --features nesting=1 \
  --password

pct start 200
```

::: warning Contenedores privilegiados
Evita los contenedores **privilegiados** salvo que sea imprescindible: en ellos el usuario `root` del contenedor equivale a `root` del anfitrión, y una vulnerabilidad podría comprometer todo el servidor.
:::

## 3. Trabajar dentro del contenedor

```bash
# Entrar en la consola del contenedor
pct enter 200

# Ya dentro: instalar un servidor web
apt update && apt install -y nginx
systemctl enable --now nginx
exit
```

Comprueba que responde desde otro equipo con `curl http://192.168.1.50`.

## 4. Gestión diaria

```bash
pct list                          # Listar contenedores
pct set 200 --memory 1024         # Ampliar RAM en caliente
pct resize 200 rootfs +4G         # Ampliar el disco
pct snapshot 200 limpio           # Instantánea
pct stop 200 && pct destroy 200   # Detener y eliminar
```

::: tip Resumen
Con Proxmox VE una misma empresa puede consolidar sus servidores en pocos equipos físicos: **VMs** para los sistemas que lo necesitan y **contenedores LXC** para todo lo demás, todo gestionado desde una única consola web.
:::
