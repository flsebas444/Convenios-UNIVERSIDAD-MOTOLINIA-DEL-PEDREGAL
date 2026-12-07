
"use strict";

/* ==========================================
   PORTAL DE CONVENIOS UMP
   CONFIGURACIÓN GENERAL
========================================== */

const CONFIG = {
    archivoJSON: "./data/convenios.json",
    diasPorVencer: 30,
    registrosPorPagina: 9,

    pdfWorker:
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
};

/* ==========================================
   VARIABLES GENERALES
========================================== */

let convenios = [];
let datosGenerales = {};
let paginaActual = 1;
let vistaActual = "tarjetas";

/* VARIABLES DEL VISOR PDF */

let pdfDocumento = null;
let pdfPaginaActual = 1;
let pdfTotalPaginas = 0;
let pdfEscala = 1;
let pdfRutaActual = "";
let pdfNombreActual = "";
let pdfTareaRender = null;
let pdfTareaCarga = null;
let pdfSesion = 0;
let pdfCola = Promise.resolve();
let pdfAjusteAutomatico = true;

/* ==========================================
   FUNCIONES AUXILIARES
========================================== */

const $ = (selector) =>
    document.querySelector(selector);

const $$ = (selector) =>
    document.querySelectorAll(selector);

const elemento = (id) =>
    document.getElementById(id);

function escribir(id, valor) {

    const destino = elemento(id);

    if (destino) {
        destino.textContent = valor;
    }

}

function escapar(valor = "") {

    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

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

function rutaSegura(ruta = "") {

    if (!ruta) return "";

    try {

        const url = new URL(ruta, document.baseURI);

        if (
            url.origin !== window.location.origin ||
            !["http:", "https:"].includes(url.protocol)
        ) {
            return "";
        }

        return url.href;

    } catch {

        return "";

    }

}

/* ==========================================
   INICIAR PLATAFORMA
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    iniciar
);

async function iniciar() {

    mostrarFechaActual();

    configurarNavegacion();

    configurarFiltros();

    configurarVista();

    configurarPaginacion();

    configurarModales();

    configurarVisorPDF();

    await cargarConvenios();

    setInterval(() => {

        mostrarFechaActual();

        actualizarIndicadores();

        mostrarConveniosInicio();

        mostrarConvenios();

        mostrarDocumentos();

    }, 60000);

}

/* ==========================================
   FECHA ACTUAL
========================================== */

function mostrarFechaActual() {

    const hoy = new Date();

    let fecha = hoy.toLocaleDateString(
        "es-MX",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    fecha =
        fecha.charAt(0).toUpperCase() +
        fecha.slice(1);

    escribir("fecha-actual", fecha);

    escribir("anio-actual", hoy.getFullYear());

}

/* ==========================================
   CARGAR BASE DE DATOS JSON
========================================== */

async function cargarConvenios() {

    try {

        const respuesta = await fetch(
            CONFIG.archivoJSON,
            {
                cache: "no-store"
            }
        );

        if (!respuesta.ok) {

            throw new Error(
                "No se encontró convenios.json"
            );

        }

        const datos = await respuesta.json();

        datosGenerales = Array.isArray(datos)
            ? {}
            : datos;

        const registros = Array.isArray(datos)
            ? datos
            : datos.convenios || datos.registros || [];

        convenios = registros

            .filter(convenio =>
                convenio.publicado !== false &&
                convenio.activo !== false &&
                normalizar(convenio.visibilidad) !== "privado"
            )

            .map(normalizarConvenio);

        actualizarPortal();

    } catch (error) {

        console.error(
            "Error al cargar convenios:",
            error
        );

        mostrarMensaje(
            "No fue posible cargar la información de los convenios.",
            "error"
        );

        [
            "convenios-inicio",
            "convenios-grid",
            "instituciones-grid"
        ].forEach(id => {

            const contenedor = elemento(id);

            if (contenedor) {

                contenedor.innerHTML = `
                    <div class="sin-resultados">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                        Información no disponible.
                    </div>
                `;

            }

        });

        ["tabla-convenios", "tabla-documentos"]
            .forEach(id => {

                const tabla = elemento(id);

                if (tabla) {

                    tabla.innerHTML = `
                        <tr>
                            <td colspan="${id === "tabla-convenios" ? 6 : 5}">
                                Información no disponible.
                            </td>
                        </tr>
                    `;

                }

            });

    }

}

/* ==========================================
   NORMALIZAR CONVENIOS
========================================== */

function normalizarConvenio(convenio, indice) {

    const institucion =
        typeof convenio.institucion === "object" &&
        convenio.institucion !== null
            ? convenio.institucion.nombre
            : convenio.institucion;

    const documentos = Array.isArray(convenio.documentos)
        ? convenio.documentos
        : [];

    return {

        id:
            String(convenio.id || `convenio-${indice + 1}`),

        institucion:
            institucion ||
            convenio.nombre ||
            "Institución sin nombre",

        siglas:
            convenio.siglas ||
            convenio.institucion?.siglas ||
            "",

        titulo:
            convenio.titulo ||
            "Convenio institucional",

        categoria:
            convenio.categoria ||
            "Sin categoría",

        descripcion:
            convenio.descripcion ||
            "Información no disponible.",

        fechaInicio:
            convenio.fechaInicio || "",

        fechaFin:
            convenio.fechaFin || "",

        logo:
            convenio.logo ||
            convenio.institucion?.logo ||
            "",

        beneficios:
            Array.isArray(convenio.beneficios)
                ? convenio.beneficios
                : [],

        requisitos:
            Array.isArray(convenio.requisitos)
                ? convenio.requisitos
                : [],

        renovacion:
            Array.isArray(convenio.renovacion)
                ? convenio.renovacion
                : convenio.renovacion
                    ? [convenio.renovacion]
                    : [],

        documentos:
            documentos.map(documento => {

                if (typeof documento === "string") {

                    return {
                        nombre: "Documento institucional",
                        ruta: documento
                    };

                }

                return {
                    nombre:
                        documento.nombre ||
                        "Documento institucional",

                    ruta:
                        documento.ruta ||
                        documento.url ||
                        ""
                };

            }).filter(documento =>
                rutaSegura(documento.ruta)
            ),

        actualizacion:
            convenio.actualizacion || ""

    };

}

/* ==========================================
   ACTUALIZAR PORTAL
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
   NAVEGACIÓN PRINCIPAL
========================================== */

function configurarNavegacion() {

    $$(".menu-item").forEach(boton => {

        boton.addEventListener("click", () => {

            cambiarSeccion(
                boton.dataset.seccion
            );

        });

    });

    $$("[data-ir]").forEach(boton => {

        boton.addEventListener("click", () => {

            cambiarSeccion(
                boton.dataset.ir
            );

        });

    });

    elemento("btn-menu")
        ?.addEventListener("click", () => {

            const sidebar = elemento("sidebar");

            const abierto =
                sidebar.classList.toggle("abierto");

            elemento("btn-menu")
                .setAttribute(
                    "aria-expanded",
                    String(abierto)
                );

        });

}

function cambiarSeccion(seccion) {

    if (seccion === "inicio") {
        seccion = "dashboard";
    }

    const destino = elemento(seccion);

    if (!destino) return;

    $$(".seccion").forEach(item => {

        item.classList.remove("activo");

        item.hidden = true;

    });

    destino.hidden = false;

    destino.classList.add("activo");

    $$(".menu-item").forEach(boton => {

        boton.classList.toggle(
            "activo",
            boton.dataset.seccion === seccion
        );

    });

    const titulos = {

        dashboard: "Inicio",

        convenios: "Convenios",

        documentos: "Documentos",

        contacto: "Contacto"

    };

    escribir(
        "titulo-pagina",
        titulos[seccion] || "Inicio"
    );

    elemento("sidebar")
        ?.classList.remove("abierto");

    elemento("btn-menu")
        ?.setAttribute("aria-expanded", "false");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

/* ==========================================
   MANEJO DE FECHAS
========================================== */

function convertirFecha(valor) {

    if (!valor) return null;

    let anio;
    let mes;
    let dia;

    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {

        [anio, mes, dia] =
            valor.split("-").map(Number);

    } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) {

        [dia, mes, anio] =
            valor.split("/").map(Number);

    } else {

        return null;

    }

    const fecha = new Date(
        anio,
        mes - 1,
        dia
    );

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

    if (!fecha) {
        return "Sin confirmar";
    }

    return fecha.toLocaleDateString(
        "es-MX",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}

/* ==========================================
   CALCULAR VIGENCIA AUTOMÁTICAMENTE
========================================== */

function obtenerEstado(convenio) {

    const hoy = new Date();

    hoy.setHours(0, 0, 0, 0);

    const inicio =
        convertirFecha(convenio.fechaInicio);

    const fin =
        convertirFecha(convenio.fechaFin);

    if (inicio && inicio > hoy) {

        return {
            clase: "pendiente",
            texto: "Pendiente de iniciar"
        };

    }

    if (!fin) {

        return {
            clase: "sin-vigencia",
            texto: "Vigencia sin confirmar"
        };

    }

    const fechaHoyUTC = Date.UTC(
        hoy.getFullYear(),
        hoy.getMonth(),
        hoy.getDate()
    );

    const fechaFinUTC = Date.UTC(
        fin.getFullYear(),
        fin.getMonth(),
        fin.getDate()
    );

    const dias =
        (fechaFinUTC - fechaHoyUTC) /
        86400000;

    if (dias < 0) {

        return {
            clase: "vencido",
            texto: "Vencido"
        };

    }

    if (dias <= CONFIG.diasPorVencer) {

        return {
            clase: "por-vencer",
            texto: "Por vencer"
        };

    }

    return {
        clase: "vigente",
        texto: "Vigente"
    };

}

/* ==========================================
   INDICADORES GENERALES
========================================== */

function actualizarIndicadores() {

    const estados = convenios.map(
        convenio => obtenerEstado(convenio).clase
    );

    escribir(
        "total-convenios",
        convenios.length
    );

    escribir(
        "total-vigentes",
        estados.filter(
            estado => estado === "vigente"
        ).length
    );

    escribir(
        "total-por-vencer",
        estados.filter(
            estado => estado === "por-vencer"
        ).length
    );

    escribir(
        "total-vencidos",
        estados.filter(
            estado => estado === "vencido"
        ).length
    );

    escribir(
        "total-pendientes",
        estados.filter(
            estado => estado === "pendiente"
        ).length
    );

}

/* ==========================================
   CATEGORÍAS
========================================== */

function actualizarCategorias() {

    const categorias = {

        "academicos":
            "cantidad-academicos",

        "beneficios":
            "cantidad-beneficios",

        "empresarial":
            "cantidad-empresarial",

        "academico-intercambio":
            "cantidad-intercambio",

        "bolsa-de-trabajo":
            "cantidad-bolsa",

        "practicas-profesionales":
            "cantidad-practicas",

        "servicio-social":
            "cantidad-servicio"

    };

    Object.entries(categorias)
        .forEach(([categoria, id]) => {

            const cantidad = convenios.filter(
                convenio =>
                    clave(convenio.categoria) === categoria
            ).length;

            escribir(id, cantidad);

        });

}

/* ==========================================
   BUSCADOR Y FILTROS
========================================== */

function configurarFiltros() {

    [
        "buscar-convenio",
        "filtro-categoria",
        "filtro-estado"
    ].forEach(id => {

        const control = elemento(id);

        if (!control) return;

        control.addEventListener(

            control.tagName === "SELECT"
                ? "change"
                : "input",

            () => {

                paginaActual = 1;

                mostrarConvenios();

            }

        );

    });

    elemento("limpiar-filtros")
        ?.addEventListener("click", () => {

            elemento("buscar-convenio").value = "";

            elemento("filtro-categoria").value = "todos";

            elemento("filtro-estado").value = "todos";

            paginaActual = 1;

            mostrarConvenios();

        });

    $$("[data-categoria]").forEach(boton => {

        boton.addEventListener("click", () => {

            elemento("buscar-convenio").value = "";

            elemento("filtro-estado").value = "todos";

            elemento("filtro-categoria").value =
                boton.dataset.categoria;

            paginaActual = 1;

            cambiarSeccion("convenios");

            mostrarConvenios();

        });

    });

    elemento("buscar-documento")
        ?.addEventListener(
            "input",
            mostrarDocumentos
        );

}

function obtenerConveniosFiltrados() {

    const busqueda = normalizar(
        elemento("buscar-convenio")?.value || ""
    );

    const categoria =
        elemento("filtro-categoria")?.value || "todos";

    const estado =
        elemento("filtro-estado")?.value || "todos";

    return convenios.filter(convenio => {

        const texto = normalizar(

            convenio.institucion + " " +

            convenio.siglas + " " +

            convenio.titulo + " " +

            convenio.descripcion + " " +

            convenio.categoria

        );

        const coincideBusqueda =
            texto.includes(busqueda);

        const coincideCategoria =
            categoria === "todos" ||
            clave(convenio.categoria) === categoria;

        const coincideEstado =
            estado === "todos" ||
            obtenerEstado(convenio).clase === estado;

        return (

            coincideBusqueda &&

            coincideCategoria &&

            coincideEstado

        );

    });

}

/* ==========================================
   GENERAR LOGOTIPOS
========================================== */

function generarLogo(convenio) {

    const ruta = rutaSegura(convenio.logo);

    if (!ruta) {

        return `
            <i class="fa-solid fa-building-columns"></i>
        `;

    }

    return `

        <img
            src="${escapar(ruta)}"
            alt="${escapar(convenio.institucion)}"
            loading="lazy"
            onerror="this.hidden=true;this.nextElementSibling.hidden=false"
        >

        <i class="fa-solid fa-building-columns"
           hidden>
        </i>

    `;

}

/* ==========================================
   GENERAR TARJETAS
========================================== */

function generarTarjeta(convenio) {

    const estado = obtenerEstado(convenio);

    const beneficios = convenio.beneficios
        .slice(0, 4)
        .map(beneficio => `

            <div class="beneficio-mini">

                <strong>
                    ${escapar(beneficio.porcentaje || "")}
                </strong>

                <span>
                    ${escapar(
                        beneficio.titulo ||
                        beneficio.descripcion ||
                        beneficio
                    )}
                </span>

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

                        ${escapar(convenio.institucion)}

                    </h3>

                    <p class="siglas-institucion">

                        ${escapar(convenio.siglas)}

                    </p>

                    <span class="categoria-convenio">

                        ${escapar(convenio.categoria)}

                    </span>

                </div>

            </div>

            <div class="convenio-estado">

                <span class="estado ${estado.clase}">

                    ${estado.texto}

                </span>

            </div>

            <p class="convenio-descripcion">

                ${escapar(convenio.descripcion)}

            </p>

            <div class="convenio-fechas">

                <div>

                    <small>Inicio</small>

                    <strong>

                        ${formatearFecha(convenio.fechaInicio)}

                    </strong>

                </div>

                <div>

                    <small>Vencimiento</small>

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
                    class="btn btn-primario"
                    data-consultar="${escapar(convenio.id)}">

                    <i class="fa-solid fa-eye"></i>

                    Consultar convenio

                </button>

                ${convenio.documentos.length ? `

                    <button
                        type="button"
                        class="btn btn-secundario"
                        data-pdf="${escapar(convenio.id)}"
                        data-documento="0">

                        <i class="fa-solid fa-file-pdf"></i>

                        Ver PDF

                    </button>

                ` : ""}

            </div>

        </article>

    `;

}

/* ==========================================
   CONVENIOS EN PÁGINA DE INICIO
========================================== */

function mostrarConveniosInicio() {

    const contenedor =
        elemento("convenios-inicio");

    if (!contenedor) return;

    contenedor.innerHTML = convenios.length

        ? convenios
            .slice(0, 6)
            .map(generarTarjeta)
            .join("")

        : `
            <div class="sin-resultados">
                No hay convenios publicados.
            </div>
        `;

}

/* ==========================================
   MOSTRAR INSTITUCIONES
========================================== */

function mostrarInstituciones() {

    const contenedor =
        elemento("instituciones-grid");

    if (!contenedor) return;

    const instituciones = new Map();

    convenios.forEach(convenio => {

        const nombre =
            normalizar(convenio.institucion);

        if (!instituciones.has(nombre)) {

            instituciones.set(nombre, convenio);

        }

    });

    contenedor.innerHTML =
        [...instituciones.values()]
            .map(convenio => `

                <button
                    type="button"
                    class="institucion-card"
                    data-institucion="${escapar(convenio.institucion)}">

                    <div class="institucion-logo">

                        ${generarLogo(convenio)}

                    </div>

                    <strong>

                        ${escapar(convenio.institucion)}

                    </strong>

                    <small>

                        ${escapar(convenio.siglas)}

                    </small>

                </button>

            `).join("") ||

        `<div class="sin-resultados">
            No hay instituciones disponibles.
        </div>`;

}

/* ==========================================
   DIRECTORIO DE CONVENIOS
========================================== */

function mostrarConvenios() {

    const filtrados =
        obtenerConveniosFiltrados();

    const totalPaginas = Math.max(

        1,

        Math.ceil(
            filtrados.length /
            CONFIG.registrosPorPagina
        )

    );

    paginaActual = Math.min(
        paginaActual,
        totalPaginas
    );

    const inicio =
        (paginaActual - 1) *
        CONFIG.registrosPorPagina;

    const registros = filtrados.slice(

        inicio,

        inicio + CONFIG.registrosPorPagina

    );

    escribir(
        "contador-resultados",
        `${filtrados.length} convenio(s) encontrado(s)`
    );

    const tarjetas =
        elemento("convenios-grid");

    if (tarjetas) {

        tarjetas.innerHTML = registros.length

            ? registros.map(generarTarjeta).join("")

            : `
                <div class="sin-resultados">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    No se encontraron convenios.

                </div>
            `;

    }

    const tabla = elemento("tabla-convenios");

    if (tabla) {

        tabla.innerHTML = registros.length

            ? registros.map(generarFila).join("")

            : `
                <tr>
                    <td colspan="6">
                        No se encontraron convenios.
                    </td>
                </tr>
            `;

    }

    actualizarPaginacion(totalPaginas);

    aplicarVista();

}

/* ==========================================
   GENERAR FILAS DE TABLA
========================================== */

function generarFila(convenio) {

    const estado = obtenerEstado(convenio);

    return `

        <tr>

            <td>

                <strong>

                    ${escapar(convenio.institucion)}

                </strong>

                <br>

                <small>

                    ${escapar(convenio.siglas)}

                </small>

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

                <span class="estado ${estado.clase}">

                    ${estado.texto}

                </span>

            </td>

            <td>

                <button
                    type="button"
                    class="btn btn-primario"
                    data-consultar="${escapar(convenio.id)}">

                    <i class="fa-solid fa-eye"></i>

                    Consultar

                </button>

            </td>

        </tr>

    `;

}

/* ==========================================
   CAMBIAR VISTA
========================================== */

function configurarVista() {

    $$("[data-vista]").forEach(boton => {

        boton.addEventListener("click", () => {

            vistaActual = boton.dataset.vista;

            aplicarVista();

        });

    });

}

function aplicarVista() {

    const tarjetas =
        elemento("vista-tarjetas");

    const tabla =
        elemento("vista-tabla");

    if (tarjetas) {

        tarjetas.hidden =
            vistaActual !== "tarjetas";

    }

    if (tabla) {

        tabla.hidden =
            vistaActual !== "tabla";

    }

    $$("[data-vista]").forEach(boton => {

        const activo =
            boton.dataset.vista === vistaActual;

        boton.classList.toggle(
            "activo",
            activo
        );

        boton.setAttribute(
            "aria-pressed",
            String(activo)
        );

    });

}

/* ==========================================
   PAGINACIÓN
========================================== */

function configurarPaginacion() {

    elemento("pagina-anterior")
        ?.addEventListener("click", () => {

            if (paginaActual > 1) {

                paginaActual--;

                mostrarConvenios();

            }

        });

    elemento("pagina-siguiente")
        ?.addEventListener("click", () => {

            const totalPaginas = Math.max(

                1,

                Math.ceil(
                    obtenerConveniosFiltrados().length /
                    CONFIG.registrosPorPagina
                )

            );

            if (paginaActual < totalPaginas) {

                paginaActual++;

                mostrarConvenios();

            }

        });

}

function actualizarPaginacion(totalPaginas) {

    escribir(

        "info-pagina",

        `Página ${paginaActual} de ${totalPaginas}`

    );

    elemento("pagina-anterior").disabled =
        paginaActual <= 1;

    elemento("pagina-siguiente").disabled =
        paginaActual >= totalPaginas;

}

/* ==========================================
   DOCUMENTOS INSTITUCIONALES
========================================== */

function mostrarDocumentos() {

    const tabla = elemento("tabla-documentos");

    if (!tabla) return;

    const busqueda = normalizar(

        elemento("buscar-documento")?.value || ""

    );

    const documentos = [];

    convenios.forEach(convenio => {

        convenio.documentos.forEach(
            (documento, indice) => {

                documentos.push({

                    convenio,

                    documento,

                    indice

                });

            }
        );

    });

    const filtrados = documentos.filter(item => {

        const texto = normalizar(

            item.documento.nombre + " " +

            item.convenio.institucion + " " +

            item.convenio.siglas

        );

        return texto.includes(busqueda);

    });

    escribir(
        "total-documentos",
        filtrados.length
    );

    tabla.innerHTML = filtrados.length

        ? filtrados.map(item => {

            const estado =
                obtenerEstado(item.convenio);

            return `

                <tr>

                    <td>

                        <i class="fa-solid fa-file-pdf"></i>

                        ${escapar(item.documento.nombre)}

                    </td>

                    <td>

                        ${escapar(item.convenio.institucion)}

                    </td>

                    <td>

                        ${escapar(item.convenio.categoria)}

                    </td>

                    <td>

                        <span class="estado ${estado.clase}">

                            ${estado.texto}

                        </span>

                    </td>

                    <td>

                        <button
                            type="button"
                            class="btn btn-primario"
                            data-pdf="${escapar(item.convenio.id)}"
                            data-documento="${item.indice}">

                            <i class="fa-solid fa-eye"></i>

                            Visualizar PDF

                        </button>

                    </td>

                </tr>

            `;

        }).join("")

        : `
            <tr>

                <td colspan="5">

                    No hay documentos disponibles.

                </td>

            </tr>
        `;

}

/* ==========================================
   CONFIGURAR VENTANAS EMERGENTES
========================================== */

function configurarModales() {

    document.addEventListener("click", evento => {

        const consultar =
            evento.target.closest("[data-consultar]");

        const pdf =
            evento.target.closest("[data-pdf]");

        const cerrar =
            evento.target.closest("[data-cerrar]");

        const institucion =
            evento.target.closest("[data-institucion]");

        if (consultar) {

            abrirDetalle(
                consultar.dataset.consultar
            );

        }

        if (pdf) {

            abrirPDF(

                pdf.dataset.pdf,

                Number(pdf.dataset.documento || 0)

            );

        }

        if (cerrar) {

            cerrarModal(
                cerrar.dataset.cerrar
            );

        }

        if (institucion) {

            elemento("buscar-convenio").value =
                institucion.dataset.institucion;

            elemento("filtro-categoria").value =
                "todos";

            elemento("filtro-estado").value =
                "todos";

            paginaActual = 1;

            cambiarSeccion("convenios");

            mostrarConvenios();

        }

    });

    $$("dialog").forEach(modal => {

        modal.addEventListener("click", evento => {

            if (evento.target !== modal) return;

            const rect = modal.getBoundingClientRect();

            if (
                evento.clientX < rect.left ||
                evento.clientX > rect.right ||
                evento.clientY < rect.top ||
                evento.clientY > rect.bottom
            ) {

                cerrarModal(modal.id);

            }

        });

    });

    elemento("modal-documento")
        ?.addEventListener("close", () => {

            limpiarVisorPDF();

            elemento("modal-documento")
                .classList.remove("pdf-fullscreen");

            actualizarIconoPantalla();

        });

}

function cerrarModal(id) {

    const modal = elemento(id);

    if (!modal) return;

    if (id === "modal-documento") {

        if (document.fullscreenElement === modal) {

            document.exitFullscreen()
                .catch(console.warn);

        }

        modal.classList.remove("pdf-fullscreen");

    }

    if (modal.open) {

        modal.close();

    }

}

/* ==========================================
   DETALLE DE CONVENIOS
========================================== */

function abrirDetalle(id) {

    const convenio = convenios.find(

        item => item.id === id

    );

    if (!convenio) return;

    const estado = obtenerEstado(convenio);

    escribir(

        "titulo-modal-detalles",

        convenio.institucion

    );

    const beneficios = convenio.beneficios
        .map(beneficio => `

            <div class="beneficio-card">

                <h3>

                    ${escapar(beneficio.porcentaje || "")}

                </h3>

                <strong>

                    ${escapar(beneficio.titulo || "")}

                </strong>

                <p>

                    ${escapar(
                        beneficio.descripcion ||
                        (typeof beneficio === "string"
                            ? beneficio
                            : "")
                    )}

                </p>

            </div>

        `).join("");

    const requisitos = convenio.requisitos
        .map(item => `

            <li>${escapar(item)}</li>

        `).join("");

    const renovacion = convenio.renovacion
        .map(item => `

            <li>${escapar(item)}</li>

        `).join("");

    const documentos = convenio.documentos
        .map((documento, indice) => `

            <button
                type="button"
                class="btn btn-secundario"
                data-pdf="${escapar(convenio.id)}"
                data-documento="${indice}">

                <i class="fa-solid fa-file-pdf"></i>

                ${escapar(documento.nombre)}

            </button>

        `).join("");

    elemento("contenido-detalle").innerHTML = `

        <div class="convenio-card-header">

            <div class="convenio-logo">

                ${generarLogo(convenio)}

            </div>

            <div>

                <h3>

                    ${escapar(convenio.titulo)}

                </h3>

                <span class="estado ${estado.clase}">

                    ${estado.texto}

                </span>

            </div>

        </div>

        <h4>Descripción</h4>

        <p>

            ${escapar(convenio.descripcion)}

        </p>

        <h4>Vigencia</h4>

        <p>

            <strong>Inicio:</strong>

            ${formatearFecha(convenio.fechaInicio)}

        </p>

        <p>

            <strong>Vencimiento:</strong>

            ${formatearFecha(convenio.fechaFin)}

        </p>

        ${beneficios ? `

            <h4>Beneficios institucionales</h4>

            <div class="beneficios-grid">

                ${beneficios}

            </div>

        ` : ""}

        ${requisitos ? `

            <h4>Requisitos</h4>

            <ul>${requisitos}</ul>

        ` : ""}

        ${renovacion ? `

            <h4>Renovación</h4>

            <ul>${renovacion}</ul>

        ` : ""}

        ${documentos ? `

            <h4>Documentos disponibles</h4>

            <div class="convenio-card-footer">

                ${documentos}

            </div>

        ` : ""}

    `;

    const modal = elemento("modal-detalle");

    if (!modal.open) {

        modal.showModal();

    }

}

/* ==========================================
   CONFIGURACIÓN DEL NUEVO VISOR PDF
========================================== */

function configurarVisorPDF() {

    if (window.pdfjsLib) {

        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            CONFIG.pdfWorker;

    }

    elemento("pdf-anterior")
        ?.addEventListener("click", () => {

            cambiarPaginaPDF(
                pdfPaginaActual - 1
            );

        });

    elemento("pdf-siguiente")
        ?.addEventListener("click", () => {

            cambiarPaginaPDF(
                pdfPaginaActual + 1
            );

        });

    elemento("pdf-pagina-actual")
        ?.addEventListener("change", evento => {

            cambiarPaginaPDF(
                Number(evento.target.value)
            );

        });

    elemento("pdf-zoom-mas")
        ?.addEventListener("click", () => {

            cambiarZoomPDF(0.25);

        });

    elemento("pdf-zoom-menos")
        ?.addEventListener("click", () => {

            cambiarZoomPDF(-0.25);

        });

    elemento("pdf-ajustar")
        ?.addEventListener(
            "click",
            ajustarPDF
        );

    elemento("pdf-pantalla-completa")
        ?.addEventListener(
            "click",
            pantallaCompletaPDF
        );

    elemento("pdf-reintentar")
        ?.addEventListener("click", () => {

            if (pdfRutaActual) {

                cargarPDF(
                    pdfRutaActual,
                    pdfNombreActual
                );

            }

        });

    document.addEventListener(
        "fullscreenchange",
        actualizarIconoPantalla
    );

    window.addEventListener("resize", () => {

        if (
            pdfDocumento &&
            elemento("modal-documento").open &&
            pdfAjusteAutomatico
        ) {

            ajustarPDF();

        }

    });

}

/* ==========================================
   ABRIR DOCUMENTO PDF
========================================== */

function abrirPDF(idConvenio, indice = 0) {

    const convenio = convenios.find(

        item => item.id === idConvenio

    );

    if (!convenio) return;

    const documento =
        convenio.documentos[indice];

    if (!documento) {

        mostrarMensaje(
            "El convenio no tiene un documento disponible.",
            "error"
        );

        return;

    }

    const ruta = rutaSegura(documento.ruta);

    if (!ruta) return;

    cargarPDF(
        ruta,
        documento.nombre
    );

}

/* ==========================================
   CARGAR PDF CON PDF.JS
========================================== */

async function cargarPDF(ruta, nombre) {

    const sesion = ++pdfSesion;

    const tareaAnterior = pdfTareaCarga;

    pdfTareaRender?.cancel();

    pdfTareaRender = null;

    pdfTareaCarga = null;

    pdfDocumento = null;

    pdfRutaActual = ruta;

    pdfNombreActual = nombre;

    pdfPaginaActual = 1;

    pdfTotalPaginas = 0;

    pdfEscala = 1;

    pdfAjusteAutomatico = true;

    escribir(
        "titulo-documento",
        nombre
    );

    escribir(
        "pdf-total-paginas",
        "—"
    );

    escribir(
        "pdf-zoom-valor",
        "100%"
    );

    elemento("pdf-pagina-actual").value = 1;

    elemento("pdf-cargando").hidden = false;

    elemento("pdf-error").hidden = true;

    elemento("pdf-contenedor-pagina").hidden = true;

    actualizarControlesPDF();

    const modal =
        elemento("modal-documento");

    if (!modal.open) {

        modal.showModal();

    }

    try {

        if (tareaAnterior) {

            await tareaAnterior.destroy()
                .catch(() => {});

        }

        if (sesion !== pdfSesion) return;

        if (!window.pdfjsLib) {

            throw new Error(
                "No se pudo cargar la librería PDF.js."
            );

        }

        pdfTareaCarga =
            window.pdfjsLib.getDocument({

                url: ruta,

                isEvalSupported: false

            });

        const documento =
            await pdfTareaCarga.promise;

        if (sesion !== pdfSesion) return;

        pdfDocumento = documento;

        pdfTotalPaginas =
            documento.numPages;

        escribir(
            "pdf-total-paginas",
            pdfTotalPaginas
        );

        elemento("pdf-pagina-actual").max =
            pdfTotalPaginas;

        await ajustarPDF();

    } catch (error) {

        if (sesion !== pdfSesion) return;

        console.error(
            "Error al cargar PDF:",
            error
        );

        mostrarErrorPDF(

            "No fue posible abrir el documento. " +

            "Verifica que el archivo exista y que su nombre coincida con el JSON."

        );

    }

}

/* ==========================================
   RENDERIZAR PÁGINAS DEL PDF
========================================== */

function renderizarPDF() {

    const sesion = pdfSesion;

    const documento = pdfDocumento;

    const paginaSolicitada = pdfPaginaActual;

    const escalaSolicitada = pdfEscala;

    if (!documento) return Promise.resolve();

    pdfTareaRender?.cancel();

    pdfCola = pdfCola.catch(() => {}).then(async () => {

        if (
            sesion !== pdfSesion ||
            documento !== pdfDocumento ||
            paginaSolicitada !== pdfPaginaActual ||
            escalaSolicitada !== pdfEscala
        ) return;

        try {

            const pagina = await documento.getPage(
                paginaSolicitada
            );

            if (
                sesion !== pdfSesion ||
                paginaSolicitada !== pdfPaginaActual ||
                escalaSolicitada !== pdfEscala
            ) return;

            const viewport = pagina.getViewport({

                scale: escalaSolicitada

            });

            const canvas =
                elemento("pdf-canvas");

            const contexto =
                canvas.getContext("2d");

            const resolucion = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            canvas.width = Math.ceil(

                viewport.width * resolucion

            );

            canvas.height = Math.ceil(

                viewport.height * resolucion

            );

            canvas.style.width =
                `${viewport.width}px`;

            canvas.style.height =
                `${viewport.height}px`;

            const tarea = pagina.render({

                canvasContext: contexto,

                viewport,

                transform: resolucion !== 1

                    ? [
                        resolucion, 0,
                        0, resolucion,
                        0, 0
                    ]

                    : null

            });

            pdfTareaRender = tarea;

            await tarea.promise;

            if (sesion !== pdfSesion) return;

            elemento("pdf-cargando").hidden = true;

            elemento("pdf-error").hidden = true;

            elemento("pdf-contenedor-pagina").hidden = false;

            actualizarControlesPDF();

        } catch (error) {

            if (
                error.name === "RenderingCancelledException" ||
                sesion !== pdfSesion
            ) return;

            console.error(error);

            mostrarErrorPDF(
                "No fue posible visualizar esta página."
            );

        } finally {

            pdfTareaRender = null;

        }

    });

    return pdfCola;

}

/* ==========================================
   CAMBIAR PÁGINA
========================================== */

function cambiarPaginaPDF(numero) {

    if (!pdfDocumento) return;

    if (!Number.isFinite(numero)) {

        actualizarControlesPDF();

        return;

    }

    pdfPaginaActual = Math.max(

        1,

        Math.min(
            Math.trunc(numero),
            pdfTotalPaginas
        )

    );

    actualizarControlesPDF();

    elemento("visor-pdf").scrollTop = 0;

    if (pdfAjusteAutomatico) {

        ajustarPDF();

    } else {

        renderizarPDF();

    }

}

/* ==========================================
   ZOOM DEL DOCUMENTO
========================================== */

function cambiarZoomPDF(cantidad) {

    if (!pdfDocumento) return;

    pdfAjusteAutomatico = false;

    pdfEscala = Math.max(

        0.25,

        Math.min(
            3,
            pdfEscala + cantidad
        )

    );

    actualizarControlesPDF();

    renderizarPDF();

}

/* ==========================================
   AJUSTAR PDF AL ANCHO
========================================== */

async function ajustarPDF() {

    if (!pdfDocumento) return;

    const sesion = pdfSesion;

    const numeroPagina = pdfPaginaActual;

    pdfAjusteAutomatico = true;

    try {

        const pagina =
            await pdfDocumento.getPage(numeroPagina);

        if (
            sesion !== pdfSesion ||
            numeroPagina !== pdfPaginaActual ||
            !pdfAjusteAutomatico
        ) return;

        const viewport = pagina.getViewport({

            scale: 1

        });

        const visor = elemento("visor-pdf");

        const estilos = getComputedStyle(visor);

        const espacio =

            parseFloat(estilos.paddingLeft) +

            parseFloat(estilos.paddingRight);

        const anchoDisponible = Math.max(

            100,

            visor.clientWidth - espacio - 20

        );

        pdfEscala = Math.max(

            0.25,

            Math.min(
                2,
                anchoDisponible / viewport.width
            )

        );

        await renderizarPDF();

    } catch (error) {

        if (sesion !== pdfSesion) return;

        console.error(error);

        mostrarErrorPDF(
            "No fue posible ajustar el documento."
        );

    }

}

/* ==========================================
   ACTUALIZAR CONTROLES PDF
========================================== */

function actualizarControlesPDF() {

    const disponible = Boolean(pdfDocumento);

    const pagina = elemento("pdf-pagina-actual");

    pagina.value = pdfPaginaActual;

    pagina.disabled = !disponible;

    elemento("pdf-anterior").disabled =

        !disponible ||

        pdfPaginaActual <= 1;

    elemento("pdf-siguiente").disabled =

        !disponible ||

        pdfPaginaActual >= pdfTotalPaginas;

    elemento("pdf-zoom-mas").disabled =

        !disponible ||

        pdfEscala >= 3;

    elemento("pdf-zoom-menos").disabled =

        !disponible ||

        pdfEscala <= 0.25;

    elemento("pdf-ajustar").disabled =
        !disponible;

    escribir(

        "pdf-zoom-valor",

        `${Math.round(pdfEscala * 100)}%`

    );

}

/* ==========================================
   PANTALLA COMPLETA DEL PDF
========================================== */

async function pantallaCompletaPDF() {

    const modal =
        elemento("modal-documento");

    if (!modal.open) return;

    if (document.fullscreenElement === modal) {

        await document.exitFullscreen()
            .catch(console.warn);

    } else if (
        modal.classList.contains("pdf-fullscreen")
    ) {

        modal.classList.remove("pdf-fullscreen");

    } else {

        try {

            if (!modal.requestFullscreen) {

                throw new Error(
                    "Pantalla completa no disponible"
                );

            }

            await modal.requestFullscreen();

        } catch {

            // Alternativa para navegadores que
            // no permiten la pantalla completa nativa.

            modal.classList.add("pdf-fullscreen");

        }

    }

    actualizarIconoPantalla();

    requestAnimationFrame(() => {

        if (pdfAjusteAutomatico) {

            ajustarPDF();

        }

    });

}

function actualizarIconoPantalla() {

    const modal =
        elemento("modal-documento");

    const icono =
        elemento("pdf-icono-pantalla");

    const boton =
        elemento("pdf-pantalla-completa");

    if (!modal || !icono || !boton) return;

    const completa =

        document.fullscreenElement === modal ||

        modal.classList.contains("pdf-fullscreen");

    icono.className = completa

        ? "fa-solid fa-compress"

        : "fa-solid fa-expand";

    boton.title = completa

        ? "Salir de pantalla completa"

        : "Pantalla completa";

    boton.setAttribute(
        "aria-label",
        boton.title
    );

}

/* ==========================================
   MOSTRAR ERROR DEL PDF
========================================== */

function mostrarErrorPDF(mensaje) {

    elemento("pdf-cargando").hidden = true;

    elemento("pdf-contenedor-pagina").hidden = true;

    elemento("pdf-error").hidden = false;

    escribir(
        "pdf-error-mensaje",
        mensaje
    );

    [

        "pdf-anterior",

        "pdf-siguiente",

        "pdf-pagina-actual",

        "pdf-zoom-mas",

        "pdf-zoom-menos",

        "pdf-ajustar"

    ].forEach(id => {

        elemento(id).disabled = true;

    });

}

/* ==========================================
   LIMPIAR VISOR PDF
========================================== */

function limpiarVisorPDF() {

    pdfSesion++;

    if (pdfTareaRender) {

        pdfTareaRender.cancel();

        pdfTareaRender = null;

    }

    if (pdfTareaCarga) {

        pdfTareaCarga.destroy()
            .catch(() => {});

        pdfTareaCarga = null;

    }

    pdfDocumento = null;

    pdfPaginaActual = 1;

    pdfTotalPaginas = 0;

    pdfEscala = 1;

    pdfRutaActual = "";

    pdfNombreActual = "";

    const canvas =
        elemento("pdf-canvas");

    if (canvas) {

        canvas.width = 0;

        canvas.height = 0;

    }

    actualizarControlesPDF();

}

/* ==========================================
   ÚLTIMA ACTUALIZACIÓN
========================================== */

function mostrarUltimaActualizacion() {

    escribir(

        "ultima-actualizacion",

        formatearFecha(
            datosGenerales.ultimaActualizacion
        )

    );

}

/* ==========================================
   CONTACTO INSTITUCIONAL
========================================== */

function mostrarContacto() {

    const contenedor =
        elemento("contacto-institucional");

    if (!contenedor) return;

    const contacto =
        datosGenerales.contacto || {};

    const datos = [

        {

            icono: "fa-building-columns",

            titulo: "Área responsable",

            valor:
                datosGenerales.institucion?.area ||
                "Vinculación Institucional"

        },

        {

            icono: "fa-envelope",

            titulo: "Correo electrónico",

            valor: contacto.correo

        },

        {

            icono: "fa-phone",

            titulo: "Teléfono",

            valor: contacto.telefono

        },

        {

            icono: "fa-clock",

            titulo: "Horario de atención",

            valor: contacto.horario

        }

    ];

    contenedor.innerHTML = `

        <div class="contacto-grid">

            ${datos.filter(item => item.valor)
                .map(item => `

                    <div class="contacto-item">

                        <i class="fa-solid ${item.icono}"></i>

                        <h4>

                            ${escapar(item.titulo)}

                        </h4>

                        <p>

                            ${escapar(item.valor)}

                        </p>

                    </div>

                `).join("")}

        </div>

    `;

}

/* ==========================================
   MENSAJES DEL SISTEMA
========================================== */

function mostrarMensaje(mensaje, tipo = "info") {

    const contenedor =
        elemento("mensaje-sistema");

    if (!contenedor) return;

    contenedor.textContent = mensaje;

    contenedor.className =
        `mensaje-sistema ${tipo}`;

    contenedor.hidden = false;

}

/* ==========================================
   FIN DEL SCRIPT
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
========================================== */
