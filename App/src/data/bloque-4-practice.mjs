import { buildPracticeQuestions } from "./build-practice-questions.mjs";

const topics = [
  ["Administración de sistemas operativos", ["Arranque y servicios", "Sistemas de archivos y paquetes", "Windows y PowerShell", "Infraestructura como código"], [
    [14, "Acabas de instalar un servicio y quieres que arranque en el próximo reinicio sin iniciarlo ahora. ¿Qué operación de systemd eliges?", "enable", "start", "status", "restart", "enable registra el arranque automático; start solo lo pone en marcha en esta sesión."],
    [16, "Un volumen se monta correctamente a mano, pero desaparece tras reiniciar. ¿Dónde declaras el montaje persistente?", "/etc/fstab", "/proc/swaps", "/etc/crontab", "/boot/grub/grub.cfg", "fstab relaciona un dispositivo con su punto de montaje, tipo y opciones. La configuración de cron o GRUB no es un sustituto."],
    [18, "Te piden solo las 12 últimas líneas de eventos.log. ¿Qué consulta usarías?", "tail -n 12 eventos.log", "head -n 12 eventos.log", "wc -l eventos.log", "tail -c 12 eventos.log", "tail empieza por el final y -n cuenta líneas; -c habría contado bytes."],
    [24, "Un paquete de pruebas se debe retirar, pero conservarás su configuración para reinstalarlo. ¿Qué operación de APT encaja?", "remove", "purge", "clean", "update", "remove elimina el paquete sin purgar sus archivos de configuración. clean opera sobre descargas, no sobre paquetes instalados."],
    [65, "Recibes objetos de un cmdlet y necesitas saber qué propiedades están disponibles para un filtro. ¿Qué añades a la canalización?", "Get-Member", "Get-Culture", "Get-Host", "Get-ChildItem", "Get-Member inspecciona el tipo y miembros de los objetos que llegan, no solo el texto mostrado en pantalla."],
    [73, "Tienes la misma configuración para seis servidores. En Ansible, ¿dónde pones la secuencia de tareas?", "En un playbook", "En el inventario de hosts", "En la caché APT", "En /etc/fstab", "El playbook define las tareas; el inventario señala sobre qué nodos se ejecutan."],
  ]],
  ["Administración de bases de datos y virtualización", ["Administración de SGBD", "Discos y almacenamiento en red", "Copias y continuidad", "Máquinas virtuales y contenedores"], [
    [29, "Un RAID 5 monta cinco discos iguales de 2 TB. Sin contar metadatos, ¿cuánta capacidad útil tendrás?", "8 TB", "10 TB", "6 TB", "2 TB", "RAID 5 dedica el equivalente a un disco a paridad repartida: (5 − 1) × 2 TB."],
    [29, "Debe tolerarse que fallen dos discos simultáneamente. ¿Qué configuración admite ese fallo por diseño con cuatro discos idénticos?", "RAID 6", "RAID 0", "RAID 5", "JBOD sin redundancia", "La doble paridad de RAID 6 permite reconstruir la información de dos miembros, frente a la paridad simple de RAID 5."],
    [47, "El equipo necesita compartir carpetas entre escritorios, no entregarles bloques sin formatear. ¿Qué opción encaja?", "NAS", "SAN Fibre Channel", "DAS dedicado", "Un volumen LVM local", "NAS ofrece acceso a nivel de archivo por red. SAN y DAS suelen suministrar bloques a un host."],
    [57, "Tienes una copia completa el lunes y diferenciales el martes y miércoles. ¿Qué necesitas para recuperar lo guardado el miércoles?", "La completa y la diferencial del miércoles", "La diferencial del miércoles únicamente", "La completa y la diferencial del martes", "Las dos diferenciales sin la completa", "Cada diferencial parte de la misma completa e incluye los cambios acumulados. La del martes no es requisito para aplicar la del miércoles."],
    [58, "El servicio debe volver en 60 minutos y el equipo tolera perder los últimos 15 minutos de datos. ¿Cómo expresas ambos objetivos?", "RTO 60 min; RPO 15 min", "RPO 60 min; RTO 15 min", "RTO 75 min; RPO 0 min", "RTO y RPO 60 min", "RTO mide cuánto tiempo puede estar interrumpido el servicio. RPO mide qué antigüedad máxima pueden tener los datos recuperados."],
    [67, "Una capa de virtualización controla el hardware sin un sistema anfitrión previo. ¿Cómo se clasifica?", "Hipervisor tipo 1", "Hipervisor tipo 2", "Servidor NAS", "Gestor de volúmenes lógicos", "El tipo 1 se ejecuta directamente sobre el hardware. El tipo 2 se ejecuta encima de un sistema anfitrión."],
  ]],
  ["Administración de servidores de correo", ["Formato MIME", "Agentes y transporte", "Consulta del buzón", "Autenticación y protección"], [
    [6, "Un mensaje ofrece el mismo texto en HTML y en texto plano para que el cliente escoja. ¿Qué tipo MIME encaja?", "multipart/alternative", "multipart/parallel", "multipart/mixed", "text/plain", "alternative agrupa representaciones equivalentes. mixed agruparía partes distintas como un texto y su archivo adjunto."],
    [11, "Un servidor quiere saber qué servidor recibe correo para ejemplo.test. ¿Qué tipo de registro consulta?", "MX", "PTR", "SOA", "AAAA", "MX designa los servidores de correo del dominio. A o AAAA resuelven las direcciones del nombre de uno de esos servidores."],
    [15, "Después de DATA, el servidor devuelve 354. ¿Es confirmación de entrega?", "No; autoriza a empezar a transmitir el mensaje", "Sí; ya ha entregado el mensaje al destinatario", "No; indica que el comando no está implementado", "Sí; certifica la firma del contenido", "354 es una respuesta intermedia. El mensaje aún tiene que transmitirse y recibir la respuesta definitiva del servidor."],
    [21, "Quieres revisar un buzón IMAP sin modificar el estado de sus mensajes. ¿Qué orden abre el buzón en modo de solo lectura?", "EXAMINE", "EXPUNGE", "DELETE", "LIST", "EXAMINE selecciona el buzón en modo de lectura. LIST solo enumera los buzones y EXPUNGE retira mensajes marcados."],
    [25, "El administrador necesita que el receptor pueda verificar una firma añadida por el dominio remitente. ¿Qué mecanismo usa?", "DKIM", "POP3S", "STARTTLS", "MX", "DKIM añade una firma verificable con una clave pública obtenida en DNS. STARTTLS protege la conexión, no firma el mensaje."],
  ]],
  ["Administración de redes de área local", ["Administración Linux y Windows", "Cuentas y grupos", "Movilidad", "Monitorización SNMP"], [
    [4, "Antes de cambiar una configuración quieres consultar la dirección de eth0 sin modificarla. ¿Qué consulta encaja?", "ip address show dev eth0", "ip route show", "ip link set eth0 down", "netstat -s", "ip address show consulta direcciones; dev limita la salida a esa interfaz. ip route muestra el encaminamiento."],
    [25, "Una cuenta necesita el grupo primario ventas y los suplementarios informes y oficina. ¿Qué distinción debes mantener?", "-g para ventas y -G para informes,oficina", "-G para ventas y -g para informes,oficina", "-s para ventas y -d para informes,oficina", "-g para todos los grupos", "El grupo principal se asigna con -g. El parámetro -G recibe la lista de grupos suplementarios."],
    [37, "La empresa compra el teléfono, lo gestiona íntegramente y prohíbe el uso personal. ¿Qué modelo es?", "COBO", "BYOD", "COPE", "CYOD con uso personal", "COBO es un dispositivo de la organización para fines exclusivamente profesionales. BYOD parte de un dispositivo del empleado."],
    [38, "Quieres administrar dos aplicaciones de trabajo en el móvil, no aplicar políticas a todo el dispositivo. ¿Qué ámbito eliges?", "MAM", "MDM", "MCM", "SNMP", "MAM tiene alcance de aplicación. MDM administra el dispositivo y MCM el contenido corporativo."],
    [50, "Un gestor SNMP necesita leer muchas entradas de una tabla sin enviar una petición por cada una. ¿Qué operación encaja?", "GetBulkRequest", "Trap", "SetRequest", "InformRequest", "GetBulkRequest obtiene bloques de valores. Trap notifica eventos, y Set solicita un cambio en el agente."],
  ]],
  ["Seguridad de la información y centros de datos", ["Dimensiones y riesgo", "Amenazas y salvaguardas", "Infraestructura de un CPD", "Firma y criptografía"], [
    [4, "Un corte eléctrico deja inaccesibles los datos durante una hora sin que nadie los copie o modifique. ¿Qué dimensión se pierde?", "Disponibilidad", "Confidencialidad", "Integridad", "No repudio", "El fallo impide el acceso cuando se necesita; no hay evidencia de divulgación o modificación."],
    [7, "Dos activos tienen la misma amenaza, pero solo uno sufriría un impacto grave y probable. ¿Qué análisis distingue los dos casos?", "El cálculo del riesgo", "El nombre de la amenaza", "El algoritmo de cifrado", "La existencia de una copia de lectura", "MAGERIT relaciona el riesgo con la posibilidad de impacto en un activo. Una amenaza común no implica un riesgo idéntico."],
    [48, "Un CPD debe poder hacer mantenimiento planificado sin detener la operación. ¿Qué nivel introduce mantenimiento concurrente?", "Tier III", "Tier I", "Tier II", "Tier 0", "Tier III introduce la capacidad de mantener componentes o vías sin interrumpir el servicio. Tier IV añade tolerancia a fallos."],
    [56, "Dos equipos comparan un resumen calculado de un archivo para detectar cambios accidentales. ¿Qué función necesitan?", "Una función hash", "Un algoritmo de compresión reversible", "Una clave de sesión para cifrar", "Un mecanismo de balanceo", "El hash obtiene un resumen verificable comparando el resultado sobre el mismo archivo. Un hash por sí solo no autentica a su autor."],
    [59, "Un documento debe seguir siendo legible y permitir comprobar su autor e integridad. ¿Qué aplicas?", "Una firma digital", "Solo cifrado de disco", "Un formato de compresión", "Solo una copia de seguridad", "La firma permite comprobar identidad e integridad sin imponer que el contenido quede secreto."],
  ]],
  ["Comunicaciones y redes", ["Señales y comunicación", "Medios guiados e inalámbricos", "Cableado y conmutación", "Comunicaciones móviles"], [
    [6, "Dos operarios pueden hablar y escuchar por el mismo canal, pero solo uno a la vez. ¿Qué modo describe ese uso?", "Semidúplex", "Símplex", "Dúplex completo", "Difusión unidireccional", "Semidúplex transmite en ambos sentidos por turnos. Dúplex completo permite ambos sentidos simultáneamente."],
    [7, "Para representar los símbolos se mantienen frecuencia y fase, y se eligen distintas amplitudes. ¿Qué parámetro se modula?", "La amplitud", "La frecuencia", "La fase", "La longitud de los intervalos", "La información reside en las variaciones de amplitud, no en un cambio de frecuencia o fase."],
    [9, "Tres señales ocupan bandas distintas del mismo medio al mismo tiempo. ¿Cómo se está compartiendo?", "Por división en frecuencia", "Por división en tiempo", "Por turnos semidúplex", "Por conmutación de circuitos", "FDM reparte el ancho de banda en franjas simultáneas. TDM repartiría intervalos de tiempo."],
    [17, "Para un enlace óptico se busca reducir la dispersión por distintos recorridos de la luz. ¿Qué tipo de fibra ayuda?", "Monomodo", "Multimodo de índice escalonado", "Coaxial", "Par trenzado", "En fibra monomodo se propaga un modo predominante y se reduce la dispersión modal, a diferencia de la multimodo."],
    [42, "Una red inalámbrica cubre un área metropolitana con tecnología WiMAX. ¿Qué familia la identifica?", "IEEE 802.16", "IEEE 802.3", "IEEE 802.15", "IEEE 802.11", "IEEE 802.16 es la familia WMAN asociada a WiMAX; 802.11 identifica WLAN."],
  ]],
  ["Modelo TCP/IP y modelo OSI", ["Capas y encapsulación", "IPv4 y subredes", "IPv6", "Configuración y transporte"], [
    [5, "Al salir del equipo, una PDU de red se transporta por Ethernet. ¿En qué se encapsula inmediatamente?", "En una trama", "En un segmento TCP", "En una sesión TLS", "En una consulta DNS", "Enlace añade su cabecera al paquete de red y forma una trama que el medio puede transportar."],
    [32, "Subdivides una red /24 en cuatro partes idénticas. ¿Qué máscara necesitas?", "255.255.255.192 (/26)", "255.255.255.128 (/25)", "255.255.255.224 (/27)", "255.255.255.252 (/30)", "Con dos bits prestados se obtienen 2² = 4 subredes. Sumarlos a /24 da /26."],
    [32, "En 192.0.2.64/26, ¿qué dirección corresponde a difusión?", "192.0.2.127", "192.0.2.64", "192.0.2.126", "192.0.2.191", "El bloque ocupa 64 a 127. Poner a uno sus seis bits de host da la última dirección, reservada a difusión."],
    [43, "Una cabecera IPv6 indica 17 en Siguiente Cabecera. ¿Qué viene a continuación?", "UDP", "TCP", "ICMPv6", "Otra cabecera IPv6 sin excepción", "La tabla de Siguiente Cabecera asigna 17 a UDP, mientras que TCP tiene el número 6."],
    [52, "La aplicación puede perder algún datagrama sin retransmitirlo y busca poco coste de transporte. ¿Qué protocolo encaja?", "UDP", "TCP", "ARP", "DHCP", "UDP no establece conexión ni confirma entregas. ARP y DHCP no son protocolos de transporte para la aplicación."],
  ]],
  ["Internet y sus protocolos", ["Arquitectura de Internet", "DNS y servicios", "Métodos HTTP", "HTTPS y TLS"], [
    [19, "Vas a asociar un nombre a una dirección IPv6. ¿Qué tipo de registro debes añadir?", "AAAA", "A", "PTR", "MX", "AAAA asocia un nombre a IPv6. A hace lo mismo para IPv4 y PTR se usa para la dirección inversa."],
    [19, "El inventario tiene una dirección IP y quiere encontrar su nombre DNS documentado. ¿Qué tipo de consulta corresponde?", "PTR", "AAAA", "MX", "TXT", "PTR interviene en la resolución inversa. AAAA parte del nombre, no de la dirección."],
    [33, "Una llamada por Internet necesita negociar participantes antes de enviar audio. ¿Qué protocolo señaliza la sesión?", "SIP", "RTP", "FTP", "NTP", "SIP negocia la sesión; RTP transporta el medio cuando se ha acordado la sesión."],
    [40, "Quieres consultar cabeceras HTTP de un archivo grande sin descargar su cuerpo. ¿Qué método eliges?", "HEAD", "GET", "POST", "PUT", "HEAD solicita las cabeceras equivalentes a GET pero el servidor no envía el cuerpo."],
    [54, "En una negociación TLS 1.3, ¿qué mensaje propone primero las capacidades del cliente?", "ClientHello", "ServerHello", "Finished del servidor", "Un registro de aplicación", "ClientHello abre la negociación. ServerHello llega después y selecciona parámetros para el intercambio."],
  ]],
  ["Seguridad y protección de redes", ["Seguridad perimetral", "Cortafuegos y proxy", "Detección y prevención", "Acceso remoto y VPN"], [
    [10, "Un cortafuegos permite las respuestas de una conexión permitida sin abrir el mismo acceso como sesión nueva. ¿Qué utiliza?", "Una tabla de conexiones con estado", "Filtrado sin estado únicamente", "Resolución DNS inversa", "Cifrado de un archivo local", "La tabla deja reconocer paquetes que pertenecen a una sesión permitida. Un filtro básico no recuerda las conexiones."],
    [15, "Un servidor web público no debe quedar en el segmento de puestos de trabajo. ¿Dónde lo sitúa el diseño perimetral del tema?", "En una DMZ", "En la red interna de administración", "En el segmento de almacenamiento de los empleados", "En un buzón IMAP", "La DMZ separa los servicios expuestos de la red de confianza para controlar los flujos entre ambas zonas."],
    [20, "Los clientes conectan con un punto de entrada frontal que reenvía las peticiones a los servidores web internos. ¿Qué función describe?", "Proxy inverso", "Proxy de salida de los empleados", "Servidor DHCP", "Cliente DNS local", "Un proxy inverso representa a los servidores de destino frente a los clientes. Un proxy directo representa a los clientes."],
    [26, "Además de detectar y alertar, el control tiene que impedir automáticamente tráfico que incumple una política. ¿Qué función necesitas?", "Prevención de intrusiones", "Detección pasiva únicamente", "Resolución ARP", "Captura de pantalla", "Un IPS puede intervenir sobre el tráfico. Un IDS pasivo observa y avisa, sin bloquearlo por sí mismo."],
    [38, "Dos sedes deben enlazar sus redes completas sin que cada empleado inicie una VPN. ¿Qué escenario encaja?", "VPN de sitio a sitio", "VPN individual de acceso remoto", "Un registro DNS SRV", "Un proxy de un solo navegador", "Una VPN de sitio a sitio une redes a través de sus pasarelas. La VPN de acceso remoto conecta a un cliente individual."],
  ]],
  ["Redes locales", ["Topologías y medios", "Ethernet y acceso al medio", "Puentes y conmutadores", "VLAN y enlaces entre switches"], [
    [11, "El receptor Ethernet quiere detectar daños de transmisión en la trama que ha recibido. ¿Qué campo utiliza?", "FCS", "Dirección MAC de origen", "Tipo EtherType", "Preámbulo", "FCS lleva la comprobación calculada sobre la trama. El preámbulo permite sincronizar, no verificar los datos."],
    [29, "Un puente recibe una trama de una MAC desconocida en el puerto 3. ¿Qué asociación aprende?", "La MAC de origen con el puerto 3", "La MAC de destino con el puerto 3", "Las dos MAC con el puerto 3", "La dirección IP de destino con el puerto 3", "El equipo sabe por qué puerto le llegó el emisor: aprende de la MAC de origen. Busca el destino en su tabla para decidir el reenvío."],
    [30, "Dos enlaces redundantes forman un ciclo entre puentes. ¿Qué protocolo evita el bucle lógico sin quitar físicamente el enlace?", "STP", "ARP", "DHCP", "SMTP", "STP selecciona un árbol activo y bloquea caminos que cerrarían ciclos. El cable puede seguir disponible como respaldo."],
    [32, "Antes de reenviar, el switch quiere validar el FCS. ¿Qué método de conmutación espera a tener la trama completa?", "Store and forward", "Cut-through inmediato", "Un repetidor físico", "Enrutamiento IP por defecto", "Store and forward recibe y comprueba la trama entera. Cut-through puede decidir el reenvío tras ver la cabecera."],
    [43, "Un solo enlace entre switches debe transportar la VLAN de voz y la de datos. ¿Qué puerto necesitas?", "Trunk", "Puerto de acceso de una sola VLAN", "Puerto en bucle local", "Puerto de un repetidor", "Un trunk lleva tráfico de varias VLAN. Cada trama se asocia a su VLAN, normalmente mediante etiqueta 802.1Q."],
  ]],
];

export const blockFourPractice = Object.fromEntries(topics.map(([, , exercises], i) => {
  const code = `B4T${i + 1}`;
  const rows = exercises.map(([page, prompt, answer, a, b, c, explanation]) => [
    prompt, answer, a, b, c, `${explanation} Referencia del temario: ${code} · página ${page}.`,
  ]);
  return [code, buildPracticeQuestions(code, [["practica", "Ejercicios guiados"]], { practica: rows })
    .map((question, index) => ({ ...question, explanation: rows[index][5] }))];
}));

const accents = ["emerald", "amber", "azure", "coral"];
export const blockFourOverrides = Object.fromEntries(topics.map(([title, sections, exercises], i) => [
  `B4T${i + 1}`, {
    title,
    shortTitle: title,
    description: `Temario de ${title.toLowerCase()} con documentación de la academia y ejercicios guiados con referencia a página.`,
    summary: exercises.slice(0, 3).map((exercise) => exercise[6]),
    sections,
    accent: accents[i % accents.length],
    testPresets: [{
      slug: "ejercicios-guiados",
      title: "Ejercicios guiados",
      description: "Aplica los conceptos a casos breves y revisa la página que explica cada solución.",
      focusSections: ["practica"],
      size: exercises.length,
    }],
  },
]));
