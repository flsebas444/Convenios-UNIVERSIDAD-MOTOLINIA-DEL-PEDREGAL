
/* ==========================================
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
   PORTAL DE CONSULTA DE CONVENIOS
   SCRIPT DE SOLO LECTURA
========================================== */

"use strict";

/* ==========================================
   CONFIGURACIÓN GENERAL
========================================== */

const CONFIG = {
    archivoJSON: "./data/convenios.json",
    diasPorVencer: 30,
    registrosPorPagina: 9,
    nombreUniversidad: "Universidad Motolinía del Pedregal"
};

let convenios = [];
let datosGenerales = {};
let paginaActual = 1;
let vistaActual = "tarjetas";

/* ==========================================
   FUNCIONES AUXILIARES
========================================== */

const $ = selector => document.querySelector(selector);

const $$ = selector => 
    Array.from(document.querySelectorAll(selector));

function elemento(...ids) {
    for (const id of ids) {
        const encontrado = document.getElementById(id);

        if (encontrado) {
            return encontrado;
        }
    }

    return null;
}

function escribir(ids, valor) {
    ids.forEach(id => {
        const el = document.getElementById(id);

        if (el) {
            el.textContent = valor;
        }
    });
}

function escapar(valor = "") {
    return String(valor ?? "").replace(
        /[&<>"']/g,
        caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter]
    );
}

function normalizar(valor = "") {
    return String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function clave(valor = "") {
    return normalizar(valor)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function rutaSegura(valor) {
    if (typeof valor !== "string" || !valor.trim()) {
        return "";
    }

    try {
        const url = new URL(valor, document.baseURI);

        if (!["http:", "https:"].includes(url.protocol)) {
            return "";
        }

        return url.href;

    } catch {
        return "";
    }
}

function mensajeSistema(texto, error = false) {
    const mensaje = $("#mensaje-sistema");

    if (!mensaje) return;

    mensaje.textContent = texto;
    mensaje.hidden = !texto;

    mensaje.classList.toggle("error", error);
}

/* ==========================================
   INICIALIZACIÓN
========================================== */

document.addEventListener("DOMContentLoaded", iniciar);

async function iniciar() {

    mostrarFechaActual();

    configurarNavegacion();

    configurarFiltros();

    configurarModales();

    configurarVista();

    configurarPaginacion();

    await cargarConvenios();

}

/* ==========================================
   FECHA ACTUAL
========================================== */

function mostrarFechaActual() {

    const fecha = new Date().toLocaleDateString(
        "es-MX",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    escribir(
        ["fecha-actual", "fechaActual"],
        fecha.charAt(0).toUpperCase() + fecha.slice(1)
    );

    $$(".fecha-actual").forEach(el => {
        el.textContent = fecha;
    });

}

/* ==========================================
   CARGAR ARCHIVO JSON
========================================== */

async function cargarConvenios() {

    try {

        const respuesta = await fetch(
            CONFIG.archivoJSON,
            { cache: "no-store" }
        );

        if (!respuesta.ok) {
            throw new Error(
                "No se pudo cargar convenios.json"
            );
        }

        const datos = await respuesta.json();

        datosGenerales = Array.isArray(datos)
            ? {}
            : datos;

        const registros = Array.isArray(datos)
            ? datos
            : datos.convenios ?? datos.registros;

        if (!Array.isArray(registros)) {
            throw new Error(
                "El JSON no contiene una lista de convenios."
            );
        }

        convenios = registros

            .filter(registro => {

                if (!registro || typeof registro !== "object") {
                    return false;
                }

                const visibilidad = normalizar(
                    registro.visibilidad
                );

                return (
                    registro.publicado !== false &&
                    registro.publico !== false &&
                    registro.activo !== false &&
                    !["interno", "privado", "borrador"]
                        .includes(visibilidad)
                );

            })

            .map(normalizarConvenio);

        actualizarPortal();

        mensajeSistema("");

        console.log(
            "Convenios cargados:",
            convenios.length
        );

    } catch (error) {

        console.error(
            "Error al cargar los convenios:",
            error
        );

        mensajeSistema(
            "No fue posible cargar la información. " +
            "Verifica el archivo data/convenios.json.",
            true
        );

        convenios = [];

        actualizarPortal();

    }

}

/* ==========================================
   NORMALIZACIÓN DE LOS CONVENIOS
========================================== */

function normalizarConvenio(registro, indice) {

    const fechas = registro.vigencia ?? registro.fechas ?? {};

    const institucion = registro.institucion;

    return {

        id: String(
            registro.id ??
            registro.folio ??
            `convenio-${indice + 1}`
        ),

        nombre: (
            typeof institucion === "object"
                ? institucion?.nombre
                : institucion
        ) ??
        registro.nombreInstitucion ??
        registro.nombre_institucion ??
        registro.empresa ??
        registro.nombre ??
        "Institución sin nombre",

        siglas: registro.siglas ??
            institucion?.siglas ??
            "",

        titulo: registro.titulo ??
            registro.nombreConvenio ??
            registro.nombre_convenio ??
            "",

        categoria: registro.categoria ??
            registro.tipo ??
            "Sin categoría",

        descripcion: registro.descripcion ??
            registro.objetivo ??
            registro.objeto ??
            "",

        fechaInicio: registro.fechaInicio ??
            registro.fecha_inicio ??
            registro.inicio ??
            fechas.inicio ??
            fechas.fechaInicio ??
            "",

        fechaFin: registro.fechaFin ??
            registro.fechaVencimiento ??
            registro.fecha_vencimiento ??
            registro.fecha_fin ??
            registro.vencimiento ??
            registro.fin ??
            fechas.fin ??
            fechas.vencimiento ??
            "",

        logo: rutaSegura(
            registro.logo ??
            registro.logotipo ??
            registro.imagen ??
            institucion?.logo ??
            ""
        ),

        beneficios: normalizarBeneficios(
            registro.beneficios ??
            registro.descuentos ??
            []
        ),

        renovacion: registro.renovacion ??
            registro.condicionesRenovacion ??
            registro.condiciones_renovacion ??
            [],

        requisitos: registro.requisitos ?? [],

        documentos: normalizarDocumentos(registro),

        actualizacion: registro.actualizacion ??
            registro.ultimaActualizacion ??
            registro.ultima_actualizacion ??
            ""

    };

}

/* ==========================================
   NORMALIZAR BENEFICIOS
========================================== */

function normalizarBeneficios(datos) {

    const lista = Array.isArray(datos)
        ? datos
        : datos
            ? [datos]
            : [];

    return lista.map(beneficio => {

        if (typeof beneficio === "string") {

            const porcentaje = beneficio.match(
                /\d+(?:[.,]\d+)?\s*%/
            );

            return {
                porcentaje: porcentaje?.[0] ?? "",
                titulo: beneficio,
                descripcion: ""
            };

        }

        let porcentaje = beneficio?.porcentaje ??
            beneficio?.descuento ??
            beneficio?.valor ??
            "";

        if (
            typeof porcentaje === "number" ||
            /^\d+(\.\d+)?$/.test(String(porcentaje))
        ) {
            porcentaje = `${porcentaje}%`;
        }

        return {

            porcentaje,

            titulo: beneficio?.titulo ??
                beneficio?.nombre ??
                beneficio?.concepto ??
                beneficio?.tipo ??
                "Beneficio educativo",

            descripcion: beneficio?.descripcion ??
                beneficio?.condiciones ??
                beneficio?.requisitos ??
                ""

        };

    });

}

/* ==========================================
   NORMALIZAR DOCUMENTOS
========================================== */

function normalizarDocumentos(registro) {

    const origen = registro.documentos ??
        registro.documento ??
        registro.pdf ??
        registro.archivoPDF ??
        registro.archivo ??
        [];

    const lista = Array.isArray(origen)
        ? origen
        : [origen];

    return lista.map(documento => {

        if (typeof documento === "string") {

            return {
                nombre: "Documento del convenio",
                ruta: rutaSegura(documento)
            };

        }

        return {

            nombre: documento?.nombre ??
                documento?.titulo ??
                "Documento del convenio",

            ruta: rutaSegura(
                documento?.ruta ??
                documento?.url ??
                documento?.archivo ??
                documento?.pdf ??
                ""
            )

        };

    }).filter(documento => documento.ruta);

}

/* ==========================================
   NAVEGACIÓN ENTRE SECCIONES
========================================== */

function configurarNavegacion() {

    document.addEventListener("click", evento => {

        const boton = evento.target.closest(
            "[data-seccion], [data-ir]"
        );

        if (!boton) return;

        const destino = boton.dataset.seccion ??
            boton.dataset.ir;

        if (!destino) return;

        evento.preventDefault();

        cambiarSeccion(destino);

    });

    const botonMenu = elemento(
        "btn-menu",
        "toggle-menu",
        "menu-toggle"
    ) ?? $(".btn-menu");

    botonMenu?.addEventListener("click", () => {

        $("#sidebar")?.classList.toggle("abierto");

    });

}

function cambiarSeccion(destino) {

    const permitidas = [
        "inicio",
        "dashboard",
        "convenios",
        "documentos",
        "contacto"
    ];

    if (!permitidas.includes(destino)) return;

    let seccion = document.getElementById(destino);

    if (!seccion && destino === "inicio") {
        seccion = $("#dashboard");
    }

    if (!seccion && destino === "dashboard") {
        seccion = $("#inicio");
    }

    if (!seccion) return;

    $$(".seccion").forEach(el => {

        el.classList.remove("activo");

        el.hidden = true;

    });

    seccion.hidden = false;

    seccion.classList.add("activo");

    $$(".menu-item").forEach(boton => {

        boton.classList.toggle(
            "activo",
            boton.dataset.seccion === destino ||
            boton.dataset.seccion === seccion.id
        );

    });

    const titulos = {
        inicio: "Inicio",
        dashboard: "Inicio",
        convenios: "Convenios",
        documentos: "Documentos",
        contacto: "Contacto"
    };

    const titulo = elemento(
        "titulo-seccion",
        "titulo-pagina",
        "page-title"
    ) ?? $(".barra-izquierda h1");

    if (titulo) {
        titulo.textContent = titulos[destino];
    }

    $("#sidebar")?.classList.remove("abierto");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

/* ==========================================
   CONTROL DE FECHAS
========================================== */

function convertirFecha(valor) {

    if (!valor) return null;

    const texto = String(valor).trim();

    let anio;
    let mes;
    let dia;

    const formatoISO = texto.match(
        /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/
    );

    const formatoMX = texto.match(
        /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
    );

    if (formatoISO) {

        anio = Number(formatoISO[1]);
        mes = Number(formatoISO[2]);
        dia = Number(formatoISO[3]);

    } else if (formatoMX) {

        dia = Number(formatoMX[1]);
        mes = Number(formatoMX[2]);
        anio = Number(formatoMX[3]);

    } else {

        return null;

    }

    const fecha = new Date(anio, mes - 1, dia);

    if (
        fecha.getFullYear() !== anio ||
        fecha.getMonth() !== mes - 1 ||
        fecha.getDate() !== dia
    ) {
        return null;
    }

    return fecha;

}

function formatearFecha(valor) {

    const fecha = convertirFecha(valor);

    if (!fecha) return "Sin especificar";

    return fecha.toLocaleDateString(
        "es-MX",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );

}

function numeroDia(fecha) {

    return Date.UTC(
        fecha.getFullYear(),
        fecha.getMonth(),
        fecha.getDate()
    ) / 86400000;

}

/* ==========================================
   CALCULAR ESTADO DEL CONVENIO
========================================== */

function obtenerEstado(convenio) {

    const hoy = new Date();

    const inicio = convertirFecha(
        convenio.fechaInicio
    );

    const fin = convertirFecha(
        convenio.fechaFin
    );

    if (!inicio || !fin || inicio > fin) {

        return {
            clase: "sin-vigencia",
            texto: "Vigencia sin confirmar",
            icono: "fa-circle-info"
        };

    }

    const diaActual = numeroDia(hoy);

    if (numeroDia(inicio) > diaActual) {

        return {
            clase: "pendiente",
            texto: "Pendiente de iniciar",
            icono: "fa-calendar-plus"
        };

    }

    const diasRestantes = numeroDia(fin) - diaActual;

    if (diasRestantes < 0) {

        return {
            clase: "vencido",
            texto: "Vencido",
            icono: "fa-circle-xmark"
        };

    }

    if (diasRestantes <= CONFIG.diasPorVencer) {

        return {
            clase: "por-vencer",
            texto: "Por vencer",
            icono: "fa-clock"
        };

    }

    return {
        clase: "vigente",
        texto: "Vigente",
        icono: "fa-circle-check"
    };

}

function generarEstado(convenio) {

    const estado = obtenerEstado(convenio);

    return `
        <span class="estado ${estado.clase}">
            <i class="fa-solid ${estado.icono}"></i>
            ${estado.texto}
        </span>
    `;

}

/* ==========================================
   ACTUALIZAR PORTAL COMPLETO
========================================== */

function actualizarPortal() {

    actualizarIndicadores();

    actualizarCategorias();

    mostrarConveniosInicio();

    mostrarInstituciones();

    mostrarConvenios();

    mostrarDocumentos();

    mostrarUltimaActualizacion();

    mostrarContacto();

}

/* ==========================================
   INDICADORES PRINCIPALES
========================================== */

function actualizarIndicadores() {

    const conteo = {

        vigente: 0,

        "por-vencer": 0,

        vencido: 0,

        pendiente: 0,

        "sin-vigencia": 0

    };

    convenios.forEach(convenio => {

        const estado = obtenerEstado(convenio);

        conteo[estado.clase]++;

    });

    escribir(
        ["total-convenios", "total-publicados"],
        convenios.length
    );

    escribir(
        ["total-vigentes"],
        conteo.vigente
    );

    escribir(
        ["total-por-vencer", "total-proximos"],
        conteo["por-vencer"]
    );

    escribir(
        ["total-vencidos"],
        conteo.vencido
    );

    escribir(
        [
            "total-pendientes",
            "total-pendientes-iniciar",
            "total-por-iniciar"
        ],
        conteo.pendiente
    );

    const tarjetas = {

        total: convenios.length,

        vigente: conteo.vigente,

        "por-vencer": conteo["por-vencer"],

        vencido: conteo.vencido,

        pendiente: conteo.pendiente

    };

    Object.entries(tarjetas).forEach(
        ([clase, cantidad]) => {

            const numero = $(
                `.tarjeta-estadistica.${clase} h3`
            );

            if (numero) {
                numero.textContent = cantidad;
            }

        }
    );

}

/* ==========================================
   CATEGORÍAS
========================================== */

function actualizarCategorias() {

    $$("[data-categoria]").forEach(boton => {

        const categoria = boton.dataset.categoria;

        const cantidad = convenios.filter(
            convenio =>
                clave(convenio.categoria) === clave(categoria)
        ).length;

        const contador = boton.querySelector(
            "small, .contador-categoria"
        );

        if (contador) {

            contador.textContent =
                `${cantidad} convenio${cantidad === 1 ? "" : "s"}`;

        }

    });

}

function configurarFiltros() {

    const controles = [

        elemento("buscar-convenio", "buscador"),

        $("#filtro-categoria"),

        $("#filtro-estado")

    ];

    controles.forEach(control => {

        if (!control) return;

        const evento = control.tagName === "SELECT"
            ? "change"
            : "input";

        control.addEventListener(evento, () => {

            paginaActual = 1;

            mostrarConvenios();

        });

    });

    elemento(
        "limpiar-filtros",
        "btn-limpiar-filtros"
    )?.addEventListener("click", limpiarFiltros);

    document.addEventListener("click", evento => {

        const boton = evento.target.closest(
            "[data-categoria]"
        );

        if (!boton) return;

        if (!boton.closest(".reportes-grid")) return;

        limpiarFiltros(false);

        const filtro = $("#filtro-categoria");

        if (filtro) {

            const opcion = Array.from(
                filtro.options
            ).find(opcion =>
                clave(opcion.value) ===
                clave(boton.dataset.categoria)
            );

            if (opcion) {
                filtro.value = opcion.value;
            }

        }

        cambiarSeccion("convenios");

        mostrarConvenios();

    });

    elemento(
        "buscar-documento",
        "buscar-documentos"
    )?.addEventListener(
        "input",
        mostrarDocumentos
    );

}

function limpiarFiltros(actualizar = true) {

    const buscador = elemento(
        "buscar-convenio",
        "buscador"
    );

    if (buscador) buscador.value = "";

    ["filtro-categoria", "filtro-estado"]
        .forEach(id => {

            const filtro = document.getElementById(id);

            if (filtro) filtro.selectedIndex = 0;

        });

    paginaActual = 1;

    if (actualizar) mostrarConvenios();

}

function obtenerConveniosFiltrados() {

    const busqueda = normalizar(
        elemento(
            "buscar-convenio",
            "buscador"
        )?.value
    );

    const categoria = clave(
        $("#filtro-categoria")?.value
    );

    const estado = clave(
        $("#filtro-estado")?.value
    );

    const todos = [
        "",
        "todos",
        "todas",
        "all"
    ];

    return convenios.filter(convenio => {

        const texto = normalizar([

            convenio.nombre,

            convenio.siglas,

            convenio.titulo,

            convenio.categoria,

            convenio.descripcion,

            convenio.id,

            ...convenio.beneficios.map(
                beneficio => beneficio.titulo
            )

        ].join(" "));

        const estadoConvenio = obtenerEstado(convenio);

        return (

            texto.includes(busqueda) &&

            (
                todos.includes(categoria) ||
                clave(convenio.categoria) === categoria
            ) &&

            (
                todos.includes(estado) ||
                estadoConvenio.clase === estado ||
                clave(estadoConvenio.texto) === estado
            )

        );

    });

}

/* ==========================================
   LOGOTIPOS
========================================== */

function generarLogo(convenio) {

    if (!convenio.logo) {

        return `
            <i class="fa-solid fa-building-columns
                      logo-alternativo"></i>
        `;

    }

    return `
        <img
            src="${escapar(convenio.logo)}"
            alt="${escapar(convenio.nombre)}"
            loading="lazy"
        >
    `;

}

document.addEventListener("error", evento => {

    const imagen = evento.target;

    if (!(imagen instanceof HTMLImageElement)) return;

    const contenedor = imagen.closest(
        ".convenio-logo, .institucion-logo"
    );

    if (!contenedor) return;

    contenedor.innerHTML = `
        <i class="fa-solid fa-building-columns
                  logo-alternativo"></i>
    `;

}, true);

/* ==========================================
   GENERAR TARJETAS DE CONVENIOS
========================================== */

function generarTarjeta(convenio) {

    const beneficios = convenio.beneficios
        .slice(0, 4)
        .map(beneficio => `

            <div class="beneficio-mini">

                <strong>
                    ${escapar(beneficio.porcentaje)}
                </strong>

                <small>
                    ${escapar(beneficio.titulo)}
                </small>

            </div>

        `).join("");

    return `

        <article class="convenio-card">

            <div class="convenio-card-header">

                <div class="convenio-logo">

                    ${generarLogo(convenio)}

                </div>

                <div class="convenio-identidad">

                    <h3 class="nombre-institucion">

                        ${escapar(convenio.nombre)}

                    </h3>

                    <p class="siglas-institucion">

                        ${escapar(convenio.siglas)}

                    </p>

                    <span class="categoria-convenio">

                        ${escapar(convenio.categoria)}

                    </span>

                </div>

            </div>

            <div>

                ${generarEstado(convenio)}

            </div>

            <p class="convenio-descripcion">

                ${escapar(
                    convenio.descripcion ||
                    convenio.titulo ||
                    "Consulta la información del convenio."
                )}

            </p>

            <div class="convenio-fechas">

                <div>

                    <small>

                        <i class="fa-solid fa-calendar-check"></i>

                        Inicio

                    </small>

                    <strong>

                        ${formatearFecha(convenio.fechaInicio)}

                    </strong>

                </div>

                <div>

                    <small>

                        <i class="fa-solid fa-calendar-days"></i>

                        Vencimiento

                    </small>

                    <strong>

                        ${formatearFecha(convenio.fechaFin)}

                    </strong>

                </div>

            </div>

            <div class="beneficios-resumen">

                ${beneficios}

            </div>

            <div class="convenio-card-footer">

                <button
                    type="button"
                    class="btn btn-primario btn-consultar"
                    data-consultar="${escapar(convenio.id)}">

                    <i class="fa-solid fa-eye"></i>

                    Consultar convenio

                </button>

                ${convenio.documentos.length ? `

                    <button
                        type="button"
                        class="btn btn-secundario btn-ver-pdf"
                        data-pdf="${escapar(
                            convenio.documentos[0].ruta
                        )}"
                        data-nombre="${escapar(
                            convenio.documentos[0].nombre
                        )}">

                        <i class="fa-solid fa-file-pdf"></i>

                        PDF

                    </button>

                ` : ""}

            </div>

        </article>

    `;

}

/* ==========================================
   CONVENIOS EN EL INICIO
========================================== */

function mostrarConveniosInicio() {

    const contenedor = elemento(

        "convenios-inicio",

        "convenios-destacados",

        "lista-convenios-inicio",

        "convenios-recientes"

    ) ?? $(".seccion.activo .convenios-grid");

    if (!contenedor) return;

    contenedor.innerHTML = convenios.length

        ? convenios.slice(0, 6)
            .map(generarTarjeta)
            .join("")

        : generarMensajeVacio(
            "No hay convenios publicados."
        );

}

/* ==========================================
   INSTITUCIONES EN CONVENIO
========================================== */

function mostrarInstituciones() {

    const contenedor = elemento(

        "instituciones-grid",

        "lista-instituciones",

        "instituciones-convenio",

        "instituciones-aliadas"

    ) ?? $(".instituciones-grid");

    if (!contenedor) return;

    const instituciones = new Map();

    convenios.forEach(convenio => {

        const identificador = normalizar(
            convenio.nombre
        );

        if (!instituciones.has(identificador)) {

            instituciones.set(
                identificador,
                convenio
            );

        }

    });

    contenedor.innerHTML = Array.from(
        instituciones.values()
    ).map(convenio => `

        <button
            type="button"
            class="institucion-card"
            data-consultar="${escapar(convenio.id)}">

            <div class="institucion-logo">

                ${generarLogo(convenio)}

            </div>

            <strong>

                ${escapar(convenio.nombre)}

            </strong>

            <small>

                ${escapar(convenio.siglas)}

            </small>

        </button>

    `).join("") || generarMensajeVacio(
        "No hay instituciones publicadas."
    );

}

/* ==========================================
   MOSTRAR DIRECTORIO DE CONVENIOS
========================================== */

function mostrarConvenios() {

    const resultados = obtenerConveniosFiltrados();

    const totalPaginas = Math.max(

        1,

        Math.ceil(
            resultados.length /
            CONFIG.registrosPorPagina
        )

    );

    paginaActual = Math.min(
        paginaActual,
        totalPaginas
    );

    const inicio = (
        paginaActual - 1
    ) * CONFIG.registrosPorPagina;

    const registros = resultados.slice(

        inicio,

        inicio + CONFIG.registrosPorPagina

    );

    const tarjetas = elemento(

        "convenios-grid",

        "lista-convenios",

        "vista-tarjetas"

    ) ?? $("#convenios .convenios-grid");

    const tabla = elemento(

        "tabla-convenios",

        "cuerpo-tabla-convenios"

    ) ?? $("#convenios tbody");

    if (tarjetas) {

        const destino = tarjetas.querySelector(
            ".convenios-grid"
        ) ?? tarjetas;

        destino.innerHTML = registros.length

            ? registros.map(generarTarjeta).join("")

            : generarMensajeVacio(
                "No se encontraron convenios."
            );

    }

    if (tabla) {

        const cuerpo = tabla.tagName === "TABLE"

            ? tabla.tBodies[0] ?? tabla.createTBody()

            : tabla;

        cuerpo.innerHTML = registros.length

            ? registros.map(generarFila).join("")

            : `
                <tr>
                    <td colspan="6">
                        No se encontraron convenios.
                    </td>
                </tr>
            `;

    }

    escribir(

        ["contador-resultados", "total-resultados"],

        `${resultados.length} convenio(s) encontrado(s)`

    );

    actualizarPaginacion(totalPaginas);

    aplicarVista();

}

/* ==========================================
   GENERAR FILAS DE LA TABLA
========================================== */

function generarFila(convenio) {

    return `

        <tr>

            <td>

                <div class="institucion-info">

                    ${convenio.logo ? `

                        <img
                            src="${escapar(convenio.logo)}"
                            alt="${escapar(convenio.siglas)}">

                    ` : ""}

                    <div>

                        <strong>

                            ${escapar(convenio.nombre)}

                        </strong>

                        <small>

                            ${escapar(convenio.siglas)}

                        </small>

                    </div>

                </div>

            </td>

            <td>

                ${escapar(convenio.categoria)}

            </td>

            <td>

                ${formatearFecha(convenio.fechaInicio)}

            </td>

            <td>

                ${formatearFecha(convenio.fechaFin)}

            </td>

            <td>

                ${generarEstado(convenio)}

            </td>

            <td>

                <button
                    type="button"
                    class="btn-ver"
                    data-consultar="${escapar(convenio.id)}">

                    <i class="fa-solid fa-eye"></i>

                    Consultar

                </button>

            </td>

        </tr>

    `;

}

/* ==========================================
   SELECTOR DE VISTA
========================================== */

function configurarVista() {

    $$(".btn-vista, [data-vista]").forEach(boton => {

        boton.addEventListener("click", () => {

            const vista = boton.dataset.vista ??
                boton.id;

            vistaActual = normalizar(vista)
                .includes("tabla")

                ? "tabla"

                : "tarjetas";

            aplicarVista();

        });

    });

}

function aplicarVista() {

    const tarjetas = elemento(

        "vista-tarjetas",

        "convenios-grid",

        "lista-convenios"

    ) ?? $("#convenios .convenios-grid");

    const tabla = elemento(

        "vista-tabla",

        "contenedor-tabla"

    ) ?? $("#convenios .tabla-responsive");

    if (tarjetas) {

        tarjetas.hidden = vistaActual === "tabla";

    }

    if (tabla) {

        tabla.hidden = vistaActual !== "tabla";

    }

    $$(".btn-vista, [data-vista]").forEach(boton => {

        const esTabla = normalizar(
            boton.dataset.vista ?? boton.id
        ).includes("tabla");

        boton.classList.toggle(

            "activo",

            esTabla === (vistaActual === "tabla")

        );

    });

}

/* ==========================================
   PAGINACIÓN
========================================== */

function configurarPaginacion() {

    elemento(

        "pagina-anterior",

        "btn-anterior"

    )?.addEventListener("click", () => {

        if (paginaActual > 1) {

            paginaActual--;

            mostrarConvenios();

        }

    });

    elemento(

        "pagina-siguiente",

        "btn-siguiente"

    )?.addEventListener("click", () => {

        const total = Math.ceil(

            obtenerConveniosFiltrados().length /

            CONFIG.registrosPorPagina

        );

        if (paginaActual < total) {

            paginaActual++;

            mostrarConvenios();

        }

    });

}

function actualizarPaginacion(total) {

    escribir(

        ["info-pagina", "pagina-info", "numero-pagina"],

        `Página ${paginaActual} de ${total}`

    );

    const anterior = elemento(

        "pagina-anterior",

        "btn-anterior"

    );

    const siguiente = elemento(

        "pagina-siguiente",

        "btn-siguiente"

    );

    if (anterior) {

        anterior.disabled = paginaActual <= 1;

    }

    if (siguiente) {

        siguiente.disabled = paginaActual >= total;

    }

}

/* ==========================================
   VENTANAS DE CONSULTA
========================================== */

function configurarModales() {

    document.addEventListener("click", evento => {

        const consultar = evento.target.closest(
            "[data-consultar]"
        );

        const pdf = evento.target.closest(
            "[data-pdf]"
        );

        const cerrar = evento.target.closest(
            "[data-cerrar], .btn-cerrar"
        );

        if (consultar) {

            abrirConvenio(
                consultar.dataset.consultar
            );

        }

        if (pdf) {

            abrirPDF(

                pdf.dataset.pdf,

                pdf.dataset.nombre

            );

        }

        if (cerrar) {

            const modal = cerrar.closest("dialog");

            if (modal?.open) modal.close();

        }

    });

    $$("dialog").forEach(modal => {

        modal.addEventListener("click", evento => {

            if (evento.target !== modal) return;

            const rect = modal.getBoundingClientRect();

            const fuera =

                evento.clientX < rect.left ||

                evento.clientX > rect.right ||

                evento.clientY < rect.top ||

                evento.clientY > rect.bottom;

            if (fuera) modal.close();

        });

    });

}

/* ==========================================
   CONSULTAR DETALLES DEL CONVENIO
========================================== */

function abrirConvenio(id) {

    const convenio = convenios.find(
        registro => registro.id === String(id)
    );

    if (!convenio) return;

    const modal = elemento(

        "modal-convenio",

        "modal-detalle",

        "modal-detalle-convenio"

    ) ?? $("dialog.modal:not(.modal-pdf)");

    if (!modal) {

        mensajeSistema(
            "No se encontró la ventana de consulta.",
            true
        );

        return;

    }

    const contenido = elemento(

        "detalle-convenio",

        "contenido-convenio",

        "contenido-detalle",

        "modal-convenio-body"

    ) ?? modal.querySelector(".modal-body");

    if (!contenido) return;

    const beneficios = convenio.beneficios
        .map(beneficio => `

            <article class="beneficio-card">

                <span class="beneficio-porcentaje">

                    ${escapar(beneficio.porcentaje)}

                </span>

                <h4>

                    ${escapar(beneficio.titulo)}

                </h4>

                <p>

                    ${escapar(beneficio.descripcion)}

                </p>

            </article>

        `).join("");

    const documentos = convenio.documentos
        .map(documento => `

            <button
                type="button"
                class="btn btn-secundario"
                data-pdf="${escapar(documento.ruta)}"
                data-nombre="${escapar(documento.nombre)}">

                <i class="fa-solid fa-file-pdf"></i>

                ${escapar(documento.nombre)}

            </button>

        `).join(" ");

    contenido.innerHTML = `

        <div class="detalle-encabezado">

            <div class="convenio-logo">

                ${generarLogo(convenio)}

            </div>

            <div>

                <h3>

                    ${escapar(convenio.nombre)}

                </h3>

                <p>

                    ${escapar(convenio.siglas)}

                </p>

                ${generarEstado(convenio)}

            </div>

        </div>

        <div class="detalle-grid">

            <div class="detalle-campo">

                <small>Categoría</small>

                <strong>

                    ${escapar(convenio.categoria)}

                </strong>

            </div>

            <div class="detalle-campo">

                <small>Estado del convenio</small>

                ${generarEstado(convenio)}

            </div>

            <div class="detalle-campo">

                <small>Fecha de inicio</small>

                <strong>

                    ${formatearFecha(convenio.fechaInicio)}

                </strong>

            </div>

            <div class="detalle-campo">

                <small>Fecha de vencimiento</small>

                <strong>

                    ${formatearFecha(convenio.fechaFin)}

                </strong>

            </div>

        </div>

        <div class="detalle-bloque">

            <h3>

                <i class="fa-solid fa-handshake"></i>

                Información del convenio

            </h3>

            <p>

                ${escapar(
                    convenio.descripcion ||
                    convenio.titulo ||
                    "Información no disponible."
                )}

            </p>

        </div>

        <div class="detalle-bloque">

            <h3>

                <i class="fa-solid fa-percent"></i>

                Beneficios y descuentos

            </h3>

            <div class="beneficios-grid">

                ${beneficios || `
                    <p>No hay beneficios publicados.</p>
                `}

            </div>

        </div>

        ${generarBloqueInformativo(
            "Requisitos",
            convenio.requisitos,
            "fa-list-check"
        )}

        ${generarBloqueInformativo(
            "Condiciones de renovación",
            convenio.renovacion,
            "fa-calendar-check"
        )}

        <div class="detalle-bloque">

            <h3>

                <i class="fa-solid fa-folder-open"></i>

                Documentos disponibles

            </h3>

            ${documentos || `
                <p>No hay documentos publicados.</p>
            `}

        </div>

    `;

    if (!modal.open) {

        modal.showModal();

    }

}

function generarBloqueInformativo(titulo, datos, icono) {

    if (!datos) return "";

    const lista = Array.isArray(datos)
        ? datos
        : [datos];

    if (!lista.length) return "";

    const contenido = lista.map(item => {

        if (typeof item === "string") {

            return `<li>${escapar(item)}</li>`;

        }

        return `

            <li>

                <strong>

                    ${escapar(
                        item?.titulo ??
                        item?.nombre ??
                        item?.concepto ??
                        ""
                    )}

                </strong>

                ${escapar(
                    item?.porcentaje ??
                    item?.valor ??
                    ""
                )}

                ${escapar(
                    item?.descripcion ??
                    item?.condiciones ??
                    ""
                )}

            </li>

        `;

    }).join("");

    return `

        <div class="detalle-bloque">

            <h3>

                <i class="fa-solid ${icono}"></i>

                ${escapar(titulo)}

            </h3>

            <ul>

                ${contenido}

            </ul>

        </div>

    `;

}

/* ==========================================
   DOCUMENTOS INSTITUCIONALES
========================================== */

function mostrarDocumentos() {

    const tabla = elemento(

        "tabla-documentos",

        "lista-documentos"

    ) ?? $("#documentos tbody");

    if (!tabla) return;

    const cuerpo = tabla.tagName === "TABLE"

        ? tabla.tBodies[0] ?? tabla.createTBody()

        : tabla;

    const busqueda = normalizar(

        elemento(

            "buscar-documento",

            "buscar-documentos"

        )?.value

    );

    const documentos = convenios.flatMap(
        convenio => convenio.documentos.map(
            documento => ({
                ...documento,
                convenio
            })
        )
    );

    const filtrados = documentos.filter(
        documento => normalizar(
            documento.nombre + " " +
            documento.convenio.nombre
        ).includes(busqueda)
    );

    escribir(

        ["total-documentos", "contador-documentos"],

        documentos.length

    );

    cuerpo.innerHTML = filtrados.length

        ? filtrados.map(documento => `

            <tr>

                <td>

                    <i class="fa-solid fa-file-pdf"></i>

                    ${escapar(documento.nombre)}

                </td>

                <td>

                    ${escapar(documento.convenio.nombre)}

                </td>

                <td>

                    ${escapar(documento.convenio.categoria)}

                </td>

                <td>

                    ${generarEstado(documento.convenio)}

                </td>

                <td>

                    <button
                        type="button"
                        class="btn-documento"
                        data-pdf="${escapar(documento.ruta)}"
                        data-nombre="${escapar(documento.nombre)}">

                        <i class="fa-solid fa-eye"></i>

                        Ver PDF

                    </button>

                </td>

            </tr>

        `).join("")

        : `

            <tr>

                <td colspan="5">

                    No hay documentos disponibles.

                </td>

            </tr>

        `;

}

/* ==========================================
   VISOR DE DOCUMENTOS PDF
========================================== */

function abrirPDF(ruta, nombre = "Documento PDF") {

    const url = rutaSegura(ruta);

    if (!url) return;

    const modal = elemento(

        "modal-pdf",

        "modal-documento"

    ) ?? $("dialog.modal-pdf");

    const visor = elemento(

        "visor-pdf",

        "iframe-pdf",

        "pdf-iframe"

    ) ?? modal?.querySelector("iframe");

    const iframe = visor?.tagName === "IFRAME"

        ? visor

        : visor?.querySelector("iframe");

    if (!modal || !iframe) {

        window.open(

            url,

            "_blank",

            "noopener,noreferrer"

        );

        return;

    }

    const titulo = elemento(

        "titulo-pdf",

        "nombre-pdf",

        "titulo-documento"

    ) ?? modal.querySelector(".modal-header h2");

    if (titulo) {

        titulo.textContent = nombre;

    }

    iframe.src = url;

    iframe.title = nombre;

    const enlace = elemento(

        "abrir-pdf",

        "abrir-pdf-nueva-pestana",

        "descargar-pdf"

    );

    if (enlace?.tagName === "A") {

        enlace.href = url;

        enlace.target = "_blank";

        enlace.rel = "noopener noreferrer";

    } else if (enlace) {

        enlace.onclick = () => window.open(

            url,

            "_blank",

            "noopener,noreferrer"

        );

    }

    modal.addEventListener(

        "close",

        () => iframe.removeAttribute("src"),

        { once: true }

    );

    if (!modal.open) {

        modal.showModal();

    }

}

/* ==========================================
   ÚLTIMA ACTUALIZACIÓN
========================================== */

function mostrarUltimaActualizacion() {

    const fechas = [

        datosGenerales.ultimaActualizacion,

        datosGenerales.ultima_actualizacion,

        datosGenerales.actualizacion,

        datosGenerales.metadata?.ultimaActualizacion,

        ...convenios.map(
            convenio => convenio.actualizacion
        )

    ].map(convertirFecha)

        .filter(Boolean)

        .sort((a, b) => b - a);

    const texto = fechas.length

        ? fechas[0].toLocaleDateString("es-MX")

        : "Sin fecha registrada";

    escribir(

        [
            "ultima-actualizacion",
            "fecha-actualizacion"
        ],

        texto

    );

}

/* ==========================================
   CONTACTO INSTITUCIONAL
========================================== */

function mostrarContacto() {

    const contenedor = $("#contacto-institucional");

    if (!contenedor) return;

    const contacto = datosGenerales.contacto ??
        datosGenerales.institucion?.contacto;

    if (!contacto || typeof contacto !== "object") {
        return;
    }

    const campos = [

        {
            titulo: "Área responsable",
            valor: contacto.area,
            icono: "fa-building-columns"
        },

        {
            titulo: "Correo electrónico",
            valor: contacto.correo ?? contacto.email,
            icono: "fa-envelope"
        },

        {
            titulo: "Teléfono",
            valor: contacto.telefono,
            icono: "fa-phone"
        },

        {
            titulo: "Horario de atención",
            valor: contacto.horario,
            icono: "fa-clock"
        },

        {
            titulo: "Dirección",
            valor: contacto.direccion,
            icono: "fa-location-dot"
        }

    ];

    const contenido = campos

        .filter(campo => campo.valor)

        .map(campo => `

            <div class="contacto-item">

                <i class="fa-solid ${campo.icono}"></i>

                <div>

                    <strong>

                        ${campo.titulo}

                    </strong>

                    <p>

                        ${escapar(campo.valor)}

                    </p>

                </div>

            </div>

        `).join("");

    if (contenido) {

        contenedor.innerHTML = contenido;

    }

}

/* ==========================================
   MENSAJES SIN RESULTADOS
========================================== */

function generarMensajeVacio(mensaje) {

    return `

        <div class="sin-resultados">

            <i class="fa-solid fa-folder-open"></i>

            <p>

                ${escapar(mensaje)}

            </p>

        </div>

    `;

}

/* ==========================================
   ACTUALIZACIÓN AUTOMÁTICA DE VIGENCIAS
========================================== */

window.setInterval(() => {

    actualizarIndicadores();

    mostrarConveniosInicio();

    mostrarConvenios();

    mostrarDocumentos();

}, 60000);

/* ==========================================
   FIN DEL ARCHIVO SCRIPT.JS

   PORTAL DE CONSULTA DE CONVENIOS
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
========================================== */
