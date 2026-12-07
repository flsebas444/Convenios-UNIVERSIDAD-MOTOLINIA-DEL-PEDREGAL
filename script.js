
"use strict";

/* ==========================================
   PORTAL DE CONSULTA DE CONVENIOS UMP
   CONFIGURACIÓN GENERAL
========================================== */

const CONFIG = {
    archivoJSON: "./data/convenios.json",
    diasPorVencer: 30,
    registrosPorPagina: 9
};

const CATEGORIAS = {
    "academicos": "Académicos",
    "beneficios": "Beneficios",
    "empresarial": "Empresarial",
    "academico-intercambio": "Académico / Intercambio",
    "bolsa-de-trabajo": "Bolsa de trabajo",
    "practicas-profesionales": "Prácticas profesionales",
    "servicio-social": "Servicio social"
};

const ESTADOS = {
    "vigente": "Vigente",
    "por-vencer": "Por vencer",
    "vencido": "Vencido",
    "pendiente": "Pendiente de iniciar",
    "sin-vigencia": "Vigencia sin confirmar"
};

let convenios = [];
let datosGenerales = {};
let paginaActual = 1;
let vistaActual = "tarjetas";

/* ==========================================
   INICIAR APLICACIÓN
========================================== */

document.addEventListener("DOMContentLoaded", iniciar);

async function iniciar() {

    mostrarFechaActual();

    configurarNavegacion();

    configurarFiltros();

    configurarVista();

    configurarPaginacion();

    configurarModales();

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
   FUNCIONES AUXILIARES
========================================== */

function elemento(id) {

    return document.getElementById(id);

}

function escribir(id, contenido) {

    const nodo = elemento(id);

    if (nodo) {

        nodo.textContent = contenido;

    }

}

function escapar(valor = "") {

    return String(valor).replace(/[&<>"']/g, caracter => {

        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[caracter];

    });

}

function normalizar(valor = "") {

    return String(valor)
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

function lista(valor) {

    if (Array.isArray(valor)) {

        return valor;

    }

    return valor ? [valor] : [];

}

function rutaSegura(ruta) {

    if (!ruta) return "";

    try {

        const url = new URL(ruta, document.baseURI);

        if (!["http:", "https:"].includes(url.protocol)) {

            return "";

        }

        return url.href;

    } catch {

        return "";

    }

}

/* ==========================================
   FECHA ACTUAL
========================================== */

function mostrarFechaActual() {

    const hoy = new Date();

    const fecha = hoy.toLocaleDateString("es-MX", {

        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"

    });

    escribir(
        "fecha-actual",
        fecha.charAt(0).toUpperCase() + fecha.slice(1)
    );

    escribir("anio-actual", hoy.getFullYear());

}

/* ==========================================
   NAVEGACIÓN
========================================== */

function configurarNavegacion() {

    document.querySelectorAll("[data-seccion]")
        .forEach(boton => {

            boton.addEventListener("click", () => {

                cambiarSeccion(boton.dataset.seccion);

            });

        });

    document.querySelectorAll("[data-ir]")
        .forEach(boton => {

            boton.addEventListener("click", () => {

                cambiarSeccion(boton.dataset.ir);

            });

        });

    const botonMenu = elemento("btn-menu");

    if (botonMenu) {

        botonMenu.addEventListener("click", () => {

            const sidebar = elemento("sidebar");

            const abierto = sidebar.classList.toggle("abierto");

            botonMenu.setAttribute(
                "aria-expanded",
                String(abierto)
            );

        });

    }

    document.addEventListener("click", evento => {

        const sidebar = elemento("sidebar");

        if (
            sidebar &&
            window.innerWidth <= 768 &&
            !sidebar.contains(evento.target) &&
            !evento.target.closest("#btn-menu")
        ) {

            sidebar.classList.remove("abierto");

            botonMenu?.setAttribute("aria-expanded", "false");

        }

    });

}

function cambiarSeccion(seccion) {

    const destino = elemento(seccion);

    if (!destino) return;

    document.querySelectorAll(".seccion")
        .forEach(nodo => {

            nodo.classList.remove("activo");

            nodo.hidden = true;

        });

    destino.hidden = false;

    destino.classList.add("activo");

    document.querySelectorAll("[data-seccion]")
        .forEach(boton => {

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
        titulos[seccion] || "Portal de convenios"
    );

    elemento("sidebar")?.classList.remove("abierto");

    elemento("btn-menu")?.setAttribute(
        "aria-expanded",
        "false"
    );

    window.scrollTo({

        top: 0,
        behavior: "smooth"

    });

}

/* ==========================================
   CARGAR ARCHIVO JSON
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
                `No se pudo cargar el JSON: ${respuesta.status}`
            );

        }

        const datos = await respuesta.json();

        datosGenerales = Array.isArray(datos)
            ? {}
            : datos;

        const registros = Array.isArray(datos)

            ? datos

            : datos.convenios || datos.registros || [];

        if (!Array.isArray(registros)) {

            throw new Error("Formato de convenios incorrecto");

        }

        convenios = registros

            .filter(registro =>

                registro &&
                registro.publicado !== false &&
                registro.activo !== false &&
                normalizar(registro.visibilidad || "publico")
                    !== "privado"

            )

            .map(normalizarConvenio);

        actualizarPortal();

        ocultarMensaje();

        console.log(
            "Convenios cargados correctamente:",
            convenios.length
        );

    } catch (error) {

        console.error(error);

        mostrarMensaje(

            "No fue posible cargar los convenios. Verifica el archivo data/convenios.json.",

            "error"

        );

        [
            "convenios-inicio",
            "convenios-grid",
            "instituciones-grid"
        ].forEach(id => {

            const nodo = elemento(id);

            if (nodo) {

                nodo.innerHTML = mensajeVacio(
                    "Información no disponible."
                );

            }

        });

        const tabla = elemento("tabla-documentos");

        if (tabla) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="5">
                        No fue posible cargar los documentos.
                    </td>
                </tr>
            `;

        }

        const tablaConvenios = elemento("tabla-convenios");

        if (tablaConvenios) {

            tablaConvenios.innerHTML = `
                <tr>
                    <td colspan="6">
                        Información no disponible.
                    </td>
                </tr>
            `;

        }

        escribir(
            "contador-resultados",
            "Información no disponible"
        );

    }

}

/* ==========================================
   NORMALIZAR INFORMACIÓN
========================================== */

function normalizarConvenio(registro, indice) {

    const institucion = typeof registro.institucion === "object"
        ? registro.institucion || {}
        : {};

    let categoria = clave(
        registro.categoria || "sin-categoria"
    );

    const equivalencias = {

        academico: "academicos",

        practica: "practicas-profesionales",

        practicas: "practicas-profesionales",

        intercambio: "academico-intercambio",

        "bolsa-trabajo": "bolsa-de-trabajo"

    };

    categoria = equivalencias[categoria] || categoria;

    return {

        id: String(registro.id || `convenio-${indice + 1}`),

        institucion:

            typeof registro.institucion === "string"

                ? registro.institucion

                : institucion.nombre ||
                  registro.nombre ||
                  "Institución",

        siglas:

            registro.siglas ||
            institucion.siglas ||
            "",

        titulo:

            registro.titulo ||
            "Convenio institucional",

        categoria,

        descripcion:

            registro.descripcion ||
            "Consulta la información de este convenio.",

        logo:

            registro.logo ||
            institucion.logo ||
            "",

        fechaInicio:

            registro.fechaInicio ||
            registro.inicio ||
            "",

        fechaFin:

            registro.fechaFin ||
            registro.vencimiento ||
            "",

        beneficios: lista(registro.beneficios).map(beneficio => {

            if (typeof beneficio === "string") {

                return {
                    porcentaje: "",
                    titulo: beneficio,
                    descripcion: ""
                };

            }

            return {

                porcentaje: beneficio?.porcentaje || "",
                titulo: beneficio?.titulo || "",
                descripcion: beneficio?.descripcion || ""

            };

        }),

        requisitos: lista(registro.requisitos),

        renovacion: lista(registro.renovacion),

        documentos: lista(registro.documentos)

            .map(documento => {

                if (typeof documento === "string") {

                    return {

                        nombre: "Documento institucional",
                        ruta: documento

                    };

                }

                return {

                    nombre:

                        documento?.nombre ||
                        documento?.titulo ||
                        "Documento institucional",

                    ruta:

                        documento?.ruta ||
                        documento?.archivo ||
                        documento?.url ||
                        ""

                };

            })

            .filter(documento => rutaSegura(documento.ruta)),

        actualizacion:

            registro.actualizacion ||
            ""

    };

}

/* ==========================================
   FECHAS Y VIGENCIAS
========================================== */

function convertirFecha(valor) {

    if (!valor) return null;

    const texto = String(valor).trim();

    let partes;

    if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) {

        partes = texto.split("-").map(Number);

    } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) {

        const [dia, mes, anio] = texto.split("/").map(Number);

        partes = [anio, mes, dia];

    } else {

        return null;

    }

    const [anio, mes, dia] = partes;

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

    if (!fecha) {

        return "Sin confirmar";

    }

    return fecha.toLocaleDateString("es-MX", {

        day: "2-digit",
        month: "short",
        year: "numeric"

    });

}

function obtenerEstado(convenio) {

    const hoy = new Date();

    hoy.setHours(0, 0, 0, 0);

    const inicio = convertirFecha(convenio.fechaInicio);

    const fin = convertirFecha(convenio.fechaFin);

    if (inicio && fin && inicio > fin) {

        return "sin-vigencia";

    }

    if (inicio && inicio > hoy) {

        return "pendiente";

    }

    if (!fin) {

        return "sin-vigencia";

    }

    const dias = Math.round(

        (fin.getTime() - hoy.getTime()) / 86400000

    );

    if (dias < 0) {

        return "vencido";

    }

    if (dias <= CONFIG.diasPorVencer) {

        return "por-vencer";

    }

    return "vigente";

}

function generarEstado(convenio) {

    const estado = obtenerEstado(convenio);

    return `
        <span class="estado ${estado}">
            ${escapar(ESTADOS[estado])}
        </span>
    `;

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
   INDICADORES GENERALES
========================================== */

function actualizarIndicadores() {

    escribir("total-convenios", convenios.length);

    escribir(

        "total-vigentes",

        convenios.filter(convenio =>

            obtenerEstado(convenio) === "vigente"

        ).length

    );

    escribir(

        "total-por-vencer",

        convenios.filter(convenio =>

            obtenerEstado(convenio) === "por-vencer"

        ).length

    );

    escribir(

        "total-vencidos",

        convenios.filter(convenio =>

            obtenerEstado(convenio) === "vencido"

        ).length

    );

    escribir(

        "total-pendientes",

        convenios.filter(convenio =>

            obtenerEstado(convenio) === "pendiente"

        ).length

    );

}

/* ==========================================
   CATEGORÍAS
========================================== */

function actualizarCategorias() {

    const categorias = {

        "academicos": "cantidad-academicos",

        "beneficios": "cantidad-beneficios",

        "empresarial": "cantidad-empresarial",

        "academico-intercambio": "cantidad-intercambio",

        "bolsa-de-trabajo": "cantidad-bolsa",

        "practicas-profesionales": "cantidad-practicas",

        "servicio-social": "cantidad-servicio"

    };

    Object.entries(categorias)

        .forEach(([categoria, id]) => {

            const cantidad = convenios.filter(

                convenio => convenio.categoria === categoria

            ).length;

            escribir(id, cantidad);

        });

}

/* ==========================================
   LOGOTIPOS INSTITUCIONALES
========================================== */

function generarLogo(convenio) {

    const ruta = rutaSegura(convenio.logo);

    if (!ruta) {

        return `
            <i class="fa-solid fa-building-columns"
               aria-hidden="true">
            </i>
        `;

    }

    return `
        <img
            src="${escapar(ruta)}"
            alt="Logotipo de ${escapar(convenio.institucion)}"
            loading="lazy"
            onerror="this.hidden=true;
                     this.nextElementSibling.hidden=false;"
        >

        <i class="fa-solid fa-building-columns"
           aria-hidden="true"
           hidden>
        </i>
    `;

}

/* ==========================================
   GENERAR TARJETAS
========================================== */

function generarTarjeta(convenio) {

    const beneficios = convenio.beneficios

        .slice(0, 4)

        .map(beneficio => `

            <div class="beneficio-mini">

                <strong>
                    ${escapar(beneficio.porcentaje)}
                </strong>

                <span>
                    ${escapar(beneficio.titulo)}
                </span>

            </div>

        `).join("");

    const documento = convenio.documentos[0];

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

                        ${escapar(
                            CATEGORIAS[convenio.categoria] ||
                            convenio.categoria
                        )}

                    </span>

                </div>

            </div>

            <div class="convenio-estado">

                ${generarEstado(convenio)}

            </div>

            <p class="convenio-descripcion">

                ${escapar(convenio.descripcion)}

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

                        <i class="fa-solid fa-calendar-xmark"></i>

                        Vencimiento

                    </small>

                    <strong>

                        ${formatearFecha(convenio.fechaFin)}

                    </strong>

                </div>

            </div>

            ${beneficios ? `

                <div class="beneficios-resumen">

                    ${beneficios}

                </div>

            ` : ""}

            <div class="convenio-card-footer">

                <button
                    type="button"
                    class="btn btn-primario"
                    data-consultar="${escapar(convenio.id)}">

                    <i class="fa-solid fa-eye"></i>

                    Consultar convenio

                </button>

                ${documento ? `

                    <button
                        type="button"
                        class="btn btn-secundario"
                        data-pdf="${escapar(documento.ruta)}"
                        data-titulo="${escapar(documento.nombre)}">

                        <i class="fa-solid fa-file-pdf"></i>

                        Ver PDF

                    </button>

                ` : ""}

            </div>

        </article>

    `;

}

/* ==========================================
   CONVENIOS EN INICIO
========================================== */

function mostrarConveniosInicio() {

    const contenedor = elemento("convenios-inicio");

    if (!contenedor) return;

    const recientes = [...convenios]

        .sort((a, b) => {

            return (

                (convertirFecha(b.actualizacion)?.getTime() || 0) -

                (convertirFecha(a.actualizacion)?.getTime() || 0)

            );

        })

        .slice(0, 6);

    contenedor.innerHTML = recientes.length

        ? recientes.map(generarTarjeta).join("")

        : mensajeVacio("No hay convenios publicados.");

}

/* ==========================================
   INSTITUCIONES EN CONVENIO
========================================== */

function mostrarInstituciones() {

    const contenedor = elemento("instituciones-grid");

    if (!contenedor) return;

    const instituciones = new Map();

    convenios.forEach(convenio => {

        const nombre = normalizar(convenio.institucion);

        if (!instituciones.has(nombre)) {

            instituciones.set(nombre, convenio);

        }

    });

    const registros = [...instituciones.values()];

    contenedor.innerHTML = registros.length

        ? registros.map(convenio => `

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

        `).join("")

        : mensajeVacio("No hay instituciones registradas.");

}

/* ==========================================
   BUSCADOR Y FILTROS
========================================== */

function configurarFiltros() {

    elemento("buscar-convenio")

        ?.addEventListener("input", reiniciarBusqueda);

    elemento("filtro-categoria")

        ?.addEventListener("change", reiniciarBusqueda);

    elemento("filtro-estado")

        ?.addEventListener("change", reiniciarBusqueda);

    elemento("limpiar-filtros")

        ?.addEventListener("click", limpiarFiltros);

    elemento("buscar-documento")

        ?.addEventListener("input", mostrarDocumentos);

    document.querySelectorAll("[data-categoria]")

        .forEach(boton => {

            boton.addEventListener("click", () => {

                limpiarFiltros();

                elemento("filtro-categoria").value =
                    boton.dataset.categoria;

                cambiarSeccion("convenios");

                reiniciarBusqueda();

            });

        });

}

function reiniciarBusqueda() {

    paginaActual = 1;

    mostrarConvenios();

}

function limpiarFiltros() {

    elemento("buscar-convenio").value = "";

    elemento("filtro-categoria").value = "todos";

    elemento("filtro-estado").value = "todos";

    reiniciarBusqueda();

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

        const contenido = normalizar([

            convenio.institucion,

            convenio.siglas,

            convenio.titulo,

            convenio.descripcion,

            CATEGORIAS[convenio.categoria] || convenio.categoria,

            ...convenio.beneficios.map(beneficio =>

                `${beneficio.titulo} ${beneficio.descripcion}`

            )

        ].join(" "));

        const coincideBusqueda =

            contenido.includes(busqueda);

        const coincideCategoria =

            categoria === "todos" ||

            convenio.categoria === categoria;

        const coincideEstado =

            estado === "todos" ||

            obtenerEstado(convenio) === estado;

        return (

            coincideBusqueda &&

            coincideCategoria &&

            coincideEstado

        );

    });

}

/* ==========================================
   MOSTRAR DIRECTORIO
   CONTENEDOR CORREGIDO
========================================== */

function mostrarConvenios() {

    const contenedor = elemento("convenios-grid");

    const tabla = elemento("tabla-convenios");

    const filtrados = obtenerConveniosFiltrados();

    const totalPaginas = Math.max(

        1,

        Math.ceil(

            filtrados.length / CONFIG.registrosPorPagina

        )

    );

    paginaActual = Math.max(

        1,

        Math.min(paginaActual, totalPaginas)

    );

    const inicio =

        (paginaActual - 1) * CONFIG.registrosPorPagina;

    const registros = filtrados.slice(

        inicio,

        inicio + CONFIG.registrosPorPagina

    );

    escribir(

        "contador-resultados",

        `${filtrados.length} convenio(s) encontrado(s)`

    );

    if (contenedor) {

        contenedor.innerHTML = registros.length

            ? registros.map(generarTarjeta).join("")

            : mensajeVacio(

                "No se encontraron convenios con estos filtros."

            );

    }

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

                ${escapar(
                    CATEGORIAS[convenio.categoria] ||
                    convenio.categoria
                )}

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
   VISTA DE TARJETAS Y TABLA
========================================== */

function configurarVista() {

    document.querySelectorAll("[data-vista]")

        .forEach(boton => {

            boton.addEventListener("click", () => {

                vistaActual = boton.dataset.vista;

                aplicarVista();

            });

        });

}

function aplicarVista() {

    const tarjetas = elemento("vista-tarjetas");

    const tabla = elemento("vista-tabla");

    if (tarjetas) {

        tarjetas.hidden = vistaActual !== "tarjetas";

    }

    if (tabla) {

        tabla.hidden = vistaActual !== "tabla";

    }

    document.querySelectorAll("[data-vista]")

        .forEach(boton => {

            const activo = boton.dataset.vista === vistaActual;

            boton.classList.toggle("activo", activo);

            boton.setAttribute("aria-pressed", String(activo));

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

            paginaActual++;

            mostrarConvenios();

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

    const documentos = convenios.flatMap(convenio =>

        convenio.documentos.map(documento => ({

            ...documento,

            convenio

        }))

    );

    const filtrados = documentos.filter(documento =>

        normalizar(

            documento.nombre + " " +

            documento.convenio.institucion + " " +

            documento.convenio.siglas

        ).includes(busqueda)

    );

    escribir("total-documentos", filtrados.length);

    tabla.innerHTML = filtrados.length

        ? filtrados.map(documento => `

            <tr>

                <td>

                    <i class="fa-solid fa-file-pdf"></i>

                    ${escapar(documento.nombre)}

                </td>

                <td>

                    ${escapar(documento.convenio.institucion)}

                </td>

                <td>

                    ${escapar(
                        CATEGORIAS[documento.convenio.categoria] ||
                        documento.convenio.categoria
                    )}

                </td>

                <td>

                    ${generarEstado(documento.convenio)}

                </td>

                <td>

                    <button
                        type="button"
                        class="btn btn-primario"
                        data-pdf="${escapar(documento.ruta)}"
                        data-titulo="${escapar(documento.nombre)}">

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
   VENTANAS EMERGENTES
========================================== */

function configurarModales() {

    document.addEventListener("click", evento => {

        const consultar = evento.target.closest("[data-consultar]");

        const pdf = evento.target.closest("[data-pdf]");

        const cerrar = evento.target.closest("[data-cerrar]");

        const institucion = evento.target.closest("[data-institucion]");

        if (consultar) {

            abrirDetalle(consultar.dataset.consultar);

        }

        if (pdf) {

            abrirPDF(

                pdf.dataset.pdf,

                pdf.dataset.titulo

            );

        }

        if (cerrar) {

            cerrarModal(cerrar.dataset.cerrar);

        }

        if (institucion) {

            limpiarFiltros();

            elemento("buscar-convenio").value =

                institucion.dataset.institucion;

            cambiarSeccion("convenios");

            reiniciarBusqueda();

        }

    });

    document.querySelectorAll("dialog")

        .forEach(modal => {

            modal.addEventListener("click", evento => {

                if (evento.target !== modal) return;

                const rectangulo = modal.getBoundingClientRect();

                const fuera =

                    evento.clientX < rectangulo.left ||

                    evento.clientX > rectangulo.right ||

                    evento.clientY < rectangulo.top ||

                    evento.clientY > rectangulo.bottom;

                if (fuera) {

                    modal.close();

                }

            });

        });

    elemento("modal-documento")

        ?.addEventListener("close", () => {

            elemento("visor-pdf").src = "about:blank";

            elemento("abrir-pdf").removeAttribute("href");

        });

}

function cerrarModal(id) {

    const modal = elemento(id);

    if (modal?.open) {

        modal.close();

    }

}

/* ==========================================
   CONSULTA DETALLADA DEL CONVENIO
========================================== */

function abrirDetalle(id) {

    const convenio = convenios.find(

        registro => registro.id === id

    );

    if (!convenio) return;

    const modal = elemento("modal-detalle");

    const contenido = elemento("contenido-detalle");

    if (!modal || !contenido) return;

    const beneficios = convenio.beneficios

        .map(beneficio => `

            <div class="beneficio-card">

                <strong class="beneficio-porcentaje">

                    ${escapar(beneficio.porcentaje)}

                </strong>

                <h4>

                    ${escapar(beneficio.titulo)}

                </h4>

                <p>

                    ${escapar(beneficio.descripcion)}

                </p>

            </div>

        `).join("");

    const requisitos = convenio.requisitos

        .map(requisito => `

            <li>${escapar(requisito)}</li>

        `).join("");

    const renovacion = convenio.renovacion

        .map(texto => `

            <li>${escapar(texto)}</li>

        `).join("");

    const documentos = convenio.documentos

        .map(documento => `

            <button
                type="button"
                class="btn btn-secundario"
                data-pdf="${escapar(documento.ruta)}"
                data-titulo="${escapar(documento.nombre)}">

                <i class="fa-solid fa-file-pdf"></i>

                ${escapar(documento.nombre)}

            </button>

        `).join("");

    escribir(

        "titulo-modal-detalles",

        convenio.titulo

    );

    contenido.innerHTML = `

        <div class="convenio-card-header">

            <div class="convenio-logo">

                ${generarLogo(convenio)}

            </div>

            <div class="convenio-identidad">

                <h3>

                    ${escapar(convenio.institucion)}

                </h3>

                <p>

                    ${escapar(convenio.siglas)}

                </p>

                ${generarEstado(convenio)}

            </div>

        </div>

        <h4>Descripción del convenio</h4>

        <p>

            ${escapar(convenio.descripcion)}

        </p>

        <h4>Vigencia</h4>

        <div class="convenio-fechas">

            <div>

                <small>Fecha de inicio</small>

                <strong>

                    ${formatearFecha(convenio.fechaInicio)}

                </strong>

            </div>

            <div>

                <small>Fecha de vencimiento</small>

                <strong>

                    ${formatearFecha(convenio.fechaFin)}

                </strong>

            </div>

        </div>

        ${beneficios ? `

            <h4>Beneficios y descuentos</h4>

            <div class="beneficios-grid">

                ${beneficios}

            </div>

        ` : ""}

        ${requisitos ? `

            <h4>Requisitos</h4>

            <ul>

                ${requisitos}

            </ul>

        ` : ""}

        ${renovacion ? `

            <h4>Información sobre renovación</h4>

            <ul>

                ${renovacion}

            </ul>

        ` : ""}

        ${documentos ? `

            <h4>Documentos institucionales</h4>

            <div class="convenio-card-footer">

                ${documentos}

            </div>

        ` : ""}

    `;

    if (!modal.open) {

        modal.showModal();

    }

}

/* ==========================================
   VISOR DE DOCUMENTOS PDF
========================================== */

function abrirPDF(ruta, titulo = "Documento institucional") {

    const modal = elemento("modal-documento");

    const visor = elemento("visor-pdf");

    const enlace = elemento("abrir-pdf");

    const url = rutaSegura(ruta);

    if (!modal || !visor || !enlace || !url) {

        mostrarMensaje(

            "El documento no está disponible.",

            "error"

        );

        return;

    }

    escribir("titulo-documento", titulo);

    visor.src = url;

    enlace.href = url;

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

        ...convenios.map(convenio => convenio.actualizacion)

    ]

        .map(convertirFecha)

        .filter(Boolean)

        .sort((a, b) => b - a);

    if (fechas.length) {

        escribir(

            "ultima-actualizacion",

            fechas[0].toLocaleDateString("es-MX", {

                day: "numeric",

                month: "long",

                year: "numeric"

            })

        );

    } else {

        escribir(

            "ultima-actualizacion",

            "Sin confirmar"

        );

    }

}

/* ==========================================
   CONTACTO INSTITUCIONAL
========================================== */

function mostrarContacto() {

    const contenedor = elemento("contacto-institucional");

    if (!contenedor) return;

    const contacto =

        datosGenerales.contacto ||

        datosGenerales.institucion?.contacto ||

        {};

    const datos = [

        {

            icono: "fa-envelope",

            titulo: "Correo electrónico",

            valor: contacto.correo || contacto.email

        },

        {

            icono: "fa-phone",

            titulo: "Teléfono",

            valor: contacto.telefono

        },

        {

            icono: "fa-location-dot",

            titulo: "Dirección",

            valor: contacto.direccion

        },

        {

            icono: "fa-clock",

            titulo: "Horario de atención",

            valor: contacto.horario

        }

    ].filter(dato => dato.valor);

    contenedor.innerHTML = datos.length

        ? `

            <div class="contacto-grid">

                ${datos.map(dato => `

                    <div class="contacto-item">

                        <i class="fa-solid ${dato.icono}"></i>

                        <h4>

                            ${escapar(dato.titulo)}

                        </h4>

                        <p>

                            ${escapar(dato.valor)}

                        </p>

                    </div>

                `).join("")}

            </div>

        `

        : "";

}

/* ==========================================
   MENSAJES DEL SISTEMA
========================================== */

function mostrarMensaje(texto, tipo = "info") {

    const mensaje = elemento("mensaje-sistema");

    if (!mensaje) return;

    mensaje.textContent = texto;

    mensaje.className = `mensaje-sistema ${tipo}`;

    mensaje.hidden = false;

}

function ocultarMensaje() {

    const mensaje = elemento("mensaje-sistema");

    if (mensaje) {

        mensaje.hidden = true;

    }

}

function mensajeVacio(texto) {

    return `

        <div class="sin-resultados">

            <i class="fa-solid fa-folder-open"></i>

            <p>

                ${escapar(texto)}

            </p>

        </div>

    `;

}

/* ==========================================
   FIN DEL SCRIPT
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
========================================== */
