# Instalación del hipervisor

En este capítulo instalaremos Proxmox VE en un servidor físico (o en una VM con virtualización anidada para hacer pruebas) y lo dejaremos listo para crear máquinas.

## 1. Preparar el medio de instalación

1. Descarga la última ISO desde la [página oficial de Proxmox](https://www.proxmox.com/en/downloads).
2. Graba la ISO en un USB. Desde Linux puedes hacerlo con `dd`:

```bash
# Identifica el USB (por ejemplo /dev/sdb) antes de ejecutarlo
lsblk
sudo dd if=proxmox-ve_8.*.iso of=/dev/sdb bs=1M status=progress conv=fdatasync
```

::: warning Cuidado con dd
`dd` sobrescribe el dispositivo de destino sin pedir confirmación. Comprueba dos veces con `lsblk` que `/dev/sdb` es el USB y no un disco con datos.
:::

En Windows puedes usar herramientas como **Rufus** o **balenaEtcher** (en Rufus, elige el modo *DD* cuando lo pregunte).

## 2. Asistente de instalación

Arranca el servidor desde el USB y elige **Install Proxmox VE (Graphical)**. El asistente pide:

| Paso | Qué configurar | Ejemplo |
| --- | --- | --- |
| Disco de destino | Disco y sistema de ficheros (ext4, xfs o ZFS) | `ZFS (RAID1)` con dos discos |
| Localización | País, zona horaria y teclado | España · Europe/Madrid · Spanish |
| Contraseña | Contraseña de `root` y correo de alertas | admin@empresa.local |
| Red de gestión | Interfaz, nombre (FQDN), IP, puerta de enlace y DNS | `pve01.empresa.local` · `192.168.1.10/24` |

Al terminar, el servidor se reinicia y muestra en pantalla la dirección de la interfaz web.

## 3. Primer acceso a la interfaz web

Desde un equipo de la misma red abre el navegador en `https://IP-DEL-SERVIDOR:8006` e inicia sesión con el usuario `root` y el *realm* **Linux PAM**.

![Panel de resumen de un nodo en la interfaz web](/capturas/interfaz-web.svg)

::: tip Aviso de certificado
La primera vez el navegador mostrará un aviso porque el certificado es autofirmado. Es normal: acepta la excepción o, en producción, configura un certificado válido desde *Nodo → Sistema → Certificados* (admite Let's Encrypt).
:::

## 4. Configuración posterior a la instalación

Sin suscripción empresarial hay que cambiar a los repositorios gratuitos *no-subscription* para poder actualizar:

```bash
# Desactivar el repositorio enterprise (requiere suscripción)
sed -i 's/^deb/#deb/' /etc/apt/sources.list.d/pve-enterprise.list

# Añadir el repositorio gratuito (Proxmox VE 8 sobre Debian 12 "bookworm")
echo "deb http://download.proxmox.com/debian/pve bookworm pve-no-subscription" \
  > /etc/apt/sources.list.d/pve-no-subscription.list

# Actualizar el sistema
apt update && apt full-upgrade -y
```

Comprueba la versión instalada y el estado de los servicios principales:

```bash
pveversion -v | head -n 3
systemctl status pveproxy pvedaemon --no-pager
```

## 5. (Opcional) Crear un clúster

Si la empresa dispone de varios servidores, se pueden unir en un clúster para usar migración en vivo y alta disponibilidad:

```bash
# En el primer nodo
pvecm create cluster-empresa

# En cada nodo que se quiera añadir
pvecm add 192.168.1.10

# Comprobar el estado
pvecm status
```

::: info Quórum
Para que la alta disponibilidad funcione correctamente se recomiendan **al menos tres nodos**, de modo que el clúster mantenga el quórum si uno falla.
:::

Con el hipervisor listo, pasamos a [crear máquinas virtuales](../practica/maquinas-virtuales).
