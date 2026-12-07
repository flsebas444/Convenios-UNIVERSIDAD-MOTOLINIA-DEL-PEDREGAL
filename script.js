
"use strict";

/* =====================================================
   SISTEMA DE ADMINISTRACIÓN DE CONVENIOS UMP
   JAVASCRIPT + BASE DE DATOS JSON
===================================================== */

/* 1. CONFIGURACIÓN GENERAL */

const $ = id => document.getElementById(id);
const $$ = selector => [...document.querySelectorAll(selector)];

const CONFIG = {
    archivoJSON: "./data/convenios.json",
    almacenamiento: "ump_admin_convenios_v1",
    configuracion: "ump_admin_config_v1",
    actividad: "ump_admin_actividad_v1",
    actualizacion: "ump_admin_actualizacion_v1",
    registrosPorPagina: 10
};

const CATEGORIAS = {
    academicos: "Académicos",
    beneficios: "Beneficios",
    empresarial: "Empresarial",
    intercambio: "Académico / Intercambio",
    bolsa: "Bolsa de trabajo",
    practicas: "Prácticas profesionales",
    servicio: "Servicio social"
};

const ESTADOS = {
    vigente: "Vigente",
    "por-vencer": "Por vencer",
    vencido: "Vencido",
    pendiente: "Pendiente de iniciar",
    "sin-vigencia": "Sin vigencia definida"
};

const TITULOS = {
    dashboard: "Dashboard",
    convenios: "Convenios",
    "nuevo-convenio": "Registro de convenios",
    renovaciones: "Renovaciones",
    documentos: "Documentos",
    reportes: "Reportes",
    "base-datos": "Base de datos",
    configuracion: "Configuración"
};

let convenios = [];
let actividad = [];
let pagina = 1;
let graficas = [];
let accionPendiente = null;
let cambiosPendientes = false;
let urlsTemporales = [];
let errorCarga = false;

let configuracion = {
    institucion: "Universidad Motolinía del Pedregal",
    area: "Vinculación Institucional",
    diasAlerta: 30,
    portal: ""
};

/* =====================================================
   2. FUNCIONES AUXILIARES
===================================================== */

const str = x => String(x ?? "");

const lista = x => Array.isArray(x) ? x : [];

const normalizar = x => str(x)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const escapar = x => str(x).replace(
    /[&<>"']/g,
    c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]
);

function valor(id) {
    return $(id).value.trim();
}

function asignar(id, contenido) {
    $(id).value = contenido ?? "";
}

function texto(id, contenido) {
    $(id).textContent = contenido ?? "";
}

function generarID() {
    return globalThis.crypto?.randomUUID?.()
        || Date.now() + "-" + Math.random().toString(36).slice(2);
}

function leerLocal(clave, defecto) {

    const contenido = localStorage.getItem(clave);

    return contenido === null
        ? defecto
        : JSON.parse(contenido);
}

function notificar(mensaje, tipo = "exito") {

    const elemento = document.createElement("div");

    elemento.className = "toast " + tipo;
    elemento.textContent = mensaje;

    $("toast-contenedor").append(elemento);

    setTimeout(() => elemento.remove(), 5000);
}

function mostrarErrorCarga(mensaje) {

    errorCarga = true;

    const elemento = $("mensaje-sistema");

    elemento.hidden = false;
    elemento.textContent = mensaje;

    notificar(mensaje, "error");
}

/* =====================================================
   3. FECHAS Y VIGENCIAS
===================================================== */

function fecha(s) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) {
        return null;
    }

    const d = new Date(s + "T00:00:00Z");

    return !isNaN(d) &&
        d.toISOString().slice(0, 10) === s
        ? d
        : null;
}

function hoy() {

    const d = new Date();

    return Date.UTC(
        d.getFullYear(),
        d.getMonth(),
        d.getDate()
    );
}

function diasRestantes(c) {

    const f = fecha(c.fechaVencimiento);

    return f
        ? Math.round((+f - hoy()) / 86400000)
        : null;
}

function obtenerEstado(c) {

    const inicio = fecha(c.fechaInicio);
    const fin = fecha(c.fechaVencimiento);

    if (!inicio || !fin || inicio > fin) {
        return "sin-vigencia";
    }

    if (hoy() < +inicio) {
        return "pendiente";
    }

    const dias = diasRestantes(c);

    if (dias < 0) {
        return "vencido";
    }

    if (dias <= configuracion.diasAlerta) {
        return "por-vencer";
    }

    return "vigente";
}

function formatoFecha(s) {

    return fecha(s)
        ? s.split("-").reverse().join("/")
        : "Sin registrar";
}

function plazo(c) {

    const dias = diasRestantes(c);

    if (dias === null) return "Sin fecha definida";
    if (dias < 0) return `Venció hace ${-dias} días`;
    if (dias === 0) return "Vence hoy";

    return `${dias} días restantes`;
}

function etiquetaEstado(c) {

    const estado = obtenerEstado(c);

    return `
        <span class="estado ${estado}">
            ${ESTADOS[estado]}
        </span>
    `;
}

/* =====================================================
   4. ESTRUCTURA DE LOS CONVENIOS
===================================================== */

const CAMPOS = {
    nombre: "nombre-institucion",
    siglas: "siglas",
    folio: "folio",
    categoria: "categoria",
    descripcion: "descripcion",
    publico: "publico-beneficiario",
    fechaDocumento: "fecha-documento",
    fechaFirma: "fecha-firma",
    fechaInicio: "fecha-inicio",
    fechaVencimiento: "fecha-vencimiento",
    excepciones: "excepciones",
    logo: "ruta-logo",
    documento: "ruta-documento",
    nombreDocumento: "nombre-documento",
    observaciones: "observaciones",
    notasInternas: "notas-internas"
};

const CONTACTOS = {
    responsable: "responsable",
    puesto: "puesto",
    correo: "correo",
    telefono: "telefono",
    whatsapp: "whatsapp",
    sitioWeb: "sitio-web",
    direccion: "direccion"
};

const GRUPOS = [
    [
        "beneficio",
        "beneficios",
        ["porcentaje", "titulo", "descripcion"]
    ],
    [
        "renovacion",
        "renovacion",
        ["valor", "titulo", "descripcion"]
    ],
    [
        "rvoe",
        "rvoe",
        [
            "programa",
            "nivel",
            "modalidad",
            "numero",
            "fecha",
            "verificado"
        ]
    ]
];

function normalizarConvenio(r) {

    if (!r || typeof r !== "object") {
        throw new Error("Registro inválido.");
    }

    const c = {
        id: str(r.id || generarID())
    };

    for (const k of Object.keys(CAMPOS)) {
        c[k] = str(r[k]);
    }

    c.fechaDocumento =
        c.fechaDocumento || str(r.fechaCarta);

    const equivalencias = {
        academico: "academicos",
        "academico-intercambio": "intercambio",
        "bolsa-trabajo": "bolsa",
        "bolsa-de-trabajo": "bolsa",
        "practicas-profesionales": "practicas",
        "servicio-social": "servicio"
    };

    c.categoria =
        equivalencias[c.categoria] || c.categoria;

    c.contacto = {};

    for (const k of Object.keys(CONTACTOS)) {

        c.contacto[k] = str(
            r.contacto?.[k] ?? r[k]
        );
    }

    for (const [prefijo, clave, campos] of GRUPOS) {

        c[clave] = lista(r[clave]).map(x =>

            Object.fromEntries(

                campos.map(f => [

                    f,

                    f === "verificado"

                        ? x?.[f] === true

                        : str(
                            typeof x === "string" &&
                            f === "titulo"
                                ? x
                                : x?.[f] ??
                                  (f === "numero" ? x?.rvoe : "")
                        )
                ])
            )
        );
    }

    c.requisitos = lista(r.requisitos).map(str);

    c.visibilidad = r.visibilidad === "publico"
        ? "publico"
        : "interno";

    c.publicarDocumento =
        r.publicarDocumento === true;

    c.fechaCreacion =
        r.fechaCreacion || new Date().toISOString();

    c.fechaModificacion =
        r.fechaModificacion || c.fechaCreacion;

    return c;
}

function validarConvenio(c) {

    if (
        !c.nombre.trim() ||
        !c.folio.trim() ||
        !Object.hasOwn(CATEGORIAS, c.categoria)
    ) {
        throw new Error(
            "Nombre, folio y categoría son obligatorios."
        );
    }

    for (const k of [
        "fechaDocumento",
        "fechaFirma",
        "fechaInicio",
        "fechaVencimiento"
    ]) {

        if (c[k] && !fecha(c[k])) {

            throw new Error("Fecha inválida: " + k);
        }
    }

    if (
        c.fechaInicio &&
        c.fechaVencimiento &&
        c.fechaInicio > c.fechaVencimiento
    ) {
        throw new Error(
            "El vencimiento no puede ser anterior al inicio."
        );
    }

    if (c.publicarDocumento && !c.documento) {

        throw new Error(
            "Falta la ruta del documento."
        );
    }

    return c;
}

function procesarJSON(datos) {

    const registros = Array.isArray(datos)
        ? datos
        : datos?.convenios;

    if (!Array.isArray(registros)) {

        throw new Error("Estructura JSON incorrecta.");
    }

    const resultado = registros.map(r =>
        validarConvenio(normalizarConvenio(r))
    );

    const ids = new Set(
        resultado.map(r => r.id)
    );

    const folios = new Set(
        resultado.map(r => normalizar(r.folio))
    );

    if (
        ids.size !== resultado.length ||
        folios.size !== resultado.length
    ) {
        throw new Error(
            "Existen identificadores o folios duplicados."
        );
    }

    return resultado;
}

/* =====================================================
   5. CONEXIÓN CON DATA/CONVENIOS.JSON
===================================================== */

async function cargarDatos() {

    try {

        const datosLocales = leerLocal(
            CONFIG.almacenamiento,
            null
        );

        if (datosLocales !== null) {

            convenios = procesarJSON(datosLocales);

            console.log(
                "Convenios cargados desde almacenamiento local."
            );

        } else {

            const respuesta = await fetch(
                CONFIG.archivoJSON,
                { cache: "no-store" }
            );

            if (!respuesta.ok) {

                throw new Error(
                    "Error HTTP " + respuesta.status
                );
            }

            const datos = await respuesta.json();

            convenios = procesarJSON(datos);

            console.log(
                "Base de datos JSON cargada correctamente."
            );
        }

    } catch (error) {

        console.error(error);

        mostrarErrorCarga(
            "No se pudo cargar la base de datos: " +
            error.message +
            ". Revisa el JSON o importa un respaldo válido."
        );
    }

    try {

        actividad = lista(
            leerLocal(CONFIG.actividad, [])
        );

        configuracion = {
            ...configuracion,
            ...leerLocal(CONFIG.configuracion, {})
        };

    } catch (error) {

        notificar(
            "No se pudo cargar la configuración.",
            "advertencia"
        );
    }

    configuracion.diasAlerta = Math.max(
        1,
        Math.min(
            365,
            Number(configuracion.diasAlerta) || 30
        )
    );
}

/* =====================================================
   6. ALMACENAMIENTO DE REGISTROS
===================================================== */

function guardarDatos(
    registros,
    accion,
    nombre,
    recuperar = false
) {

    if (errorCarga && !recuperar) {

        notificar(
            "Recupera primero la base de datos mediante una importación.",
            "error"
        );

        return false;
    }

    try {

        localStorage.setItem(
            CONFIG.almacenamiento,
            JSON.stringify(registros)
        );

    } catch (error) {

        notificar(
            "No se guardaron los cambios: " + error.message,
            "error"
        );

        return false;
    }

    convenios = registros;

    errorCarga = false;

    $("mensaje-sistema").hidden = true;

    actividad.unshift({
        accion,
        nombre,
        fecha: new Date().toISOString()
    });

    actividad = actividad.slice(0, 100);

    try {

        localStorage.setItem(
            CONFIG.actividad,
            JSON.stringify(actividad)
        );

        localStorage.setItem(
            CONFIG.actualizacion,
            JSON.stringify(new Date().toISOString())
        );

    } catch {

        notificar(
            "Registro guardado, pero no la bitácora.",
            "advertencia"
        );
    }

    actualizarTodo();

    return true;
}

/* =====================================================
   7. NAVEGACIÓN ENTRE MÓDULOS
===================================================== */

function mostrarSeccion(id) {

    if (
        cambiosPendientes &&
        id !== "nuevo-convenio" &&
        !confirm("¿Salir sin guardar los cambios?")
    ) {
        return;
    }

    cambiosPendientes = false;

    $$(".seccion").forEach(s => {

        s.hidden = s.id !== id;

        s.classList.toggle(
            "activo",
            s.id === id
        );
    });

    $$("[data-seccion]").forEach(b => {

        b.classList.toggle(
            "activo",
            b.dataset.seccion === id
        );
    });

    texto("titulo-pagina", TITULOS[id]);

    $("sidebar").classList.remove(
        "abierto",
        "activo"
    );

    document.body.classList.remove(
        "sidebar-abierto"
    );

    $("toggle-sidebar").setAttribute(
        "aria-expanded",
        "false"
    );

    actualizarTodo();

    window.scrollTo(0, 0);
}

/* =====================================================
   8. BOTONES DE ACCIÓN
===================================================== */

function boton(c, accion, icono, titulo) {

    return `
        <button type="button"
                class="btn-accion ${accion}"
                data-accion="${accion}"
                data-id="${escapar(c.id)}"
                title="${titulo}"
                aria-label="${titulo}">

            <i class="fa-solid ${icono}"></i>

        </button>
    `;
}

function botonesAccion(c) {

    return `
        <div class="acciones-tabla">

            ${boton(c, "ver", "fa-eye", "Ver detalles")}

            ${boton(c, "editar", "fa-pen", "Editar")}

            ${boton(
                c,
                "renovar",
                "fa-calendar-check",
                "Renovar"
            )}

            ${boton(
                c,
                "eliminar",
                "fa-trash",
                "Eliminar"
            )}

        </div>
    `;
}

function tablaVacia(columnas) {

    return `
        <tr>
            <td colspan="${columnas}">
                No hay registros.
            </td>
        </tr>
    `;
}

/* =====================================================
   9. ALERTAS AUTOMÁTICAS
===================================================== */

function obtenerAlertas() {

    return convenios

        .filter(c =>

            ["vencido", "por-vencer"].includes(
                obtenerEstado(c)
            )
        )

        .sort((a, b) =>
            diasRestantes(a) - diasRestantes(b)
        );
}

function crearAlerta(c) {

    return `
        <div class="alerta-item ${obtenerEstado(c)}">

            <i class="fa-solid fa-clock"></i>

            <div class="alerta-contenido">

                <strong>${escapar(c.nombre)}</strong>

                <p>${escapar(plazo(c))}</p>

            </div>

            ${boton(
                c,
                "renovar",
                "fa-calendar-check",
                "Revisar"
            )}

        </div>
    `;
}

/* =====================================================
   10. DIRECTORIO Y FILTROS
===================================================== */

function renderizarTabla() {

    const busqueda = normalizar(
        valor("buscar-convenio")
    );

    const registros = convenios.filter(c =>

        normalizar([
            c.nombre,
            c.folio,
            c.siglas,
            c.descripcion,
            CATEGORIAS[c.categoria]
        ].join(" ")).includes(busqueda)

        && ["todos", c.categoria].includes(
            valor("filtro-categoria")
        )

        && ["todos", obtenerEstado(c)].includes(
            valor("filtro-estado")
        )

        && ["todos", c.visibilidad].includes(
            valor("filtro-publicacion")
        )

    ).sort((a, b) =>
        a.nombre.localeCompare(b.nombre, "es")
    );

    const cantidad = CONFIG.registrosPorPagina;

    const max = Math.max(
        1,
        Math.ceil(registros.length / cantidad)
    );

    pagina = Math.max(1, Math.min(pagina, max));

    texto(
        "contador-resultados",
        registros.length + " convenio(s)"
    );

    $("tabla-convenios").innerHTML = registros

        .slice(
            (pagina - 1) * cantidad,
            pagina * cantidad
        )

        .map(c => `
            <tr>

                <td>
                    <strong>${escapar(c.nombre)}</strong>
                    <small>${escapar(c.siglas)}</small>
                </td>

                <td>${escapar(c.folio)}</td>

                <td>
                    ${escapar(CATEGORIAS[c.categoria])}
                </td>

                <td>${formatoFecha(c.fechaInicio)}</td>

                <td>${formatoFecha(c.fechaVencimiento)}</td>

                <td>${etiquetaEstado(c)}</td>

                <td>

                    <span class="visibilidad ${c.visibilidad}">

                        ${c.visibilidad === "publico"
                            ? "Público"
                            : "Interno"}

                    </span>

                </td>

                <td>${botonesAccion(c)}</td>

            </tr>
        `).join("") || tablaVacia(8);

    $("paginacion").hidden = max <= 1;

    texto("numero-pagina", `${pagina} de ${max}`);

    $("pagina-anterior").disabled = pagina === 1;

    $("pagina-siguiente").disabled = pagina === max;
}

/* =====================================================
   11. GRÁFICAS DEL DASHBOARD
===================================================== */

function actualizarGraficas(estados, cantidades) {

    if (
        typeof Chart === "undefined" ||
        $("dashboard").hidden
    ) {
        return;
    }

    graficas.forEach(g => g.destroy());

    graficas = [];

    graficas.push(

        new Chart($("grafica-estados"), {

            type: "doughnut",

            data: {

                labels: estados.map(e => ESTADOS[e]),

                datasets: [{

                    data: cantidades,

                    backgroundColor: [
                        "#16834b",
                        "#c9a34e",
                        "#c33b3b",
                        "#2458a5",
                        "#94a3b8"
                    ],

                    borderColor: "#ffffff",
                    borderWidth: 3

                }]
            },

            options: {

                responsive: true,
                maintainAspectRatio: false,
                cutout: "68%",

                plugins: {

                    legend: {
                        position: "bottom"
                    }
                }
            }
        })
    );

    const categorias = Object.keys(CATEGORIAS);

    graficas.push(

        new Chart($("grafica-categorias"), {

            type: "bar",

            data: {

                labels: categorias.map(c => CATEGORIAS[c]),

                datasets: [{

                    label: "Convenios",

                    data: categorias.map(c =>

                        convenios.filter(
                            r => r.categoria === c
                        ).length
                    ),

                    backgroundColor: "#17365d",

                    borderRadius: 6

                }]
            },

            options: {

                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: false
                    }
                },

                scales: {

                    x: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        })
    );
}

/* =====================================================
   12. ACTUALIZACIÓN GENERAL DEL DASHBOARD
===================================================== */

function actualizarTodo() {

    texto(
        "fecha-actual",
        new Date().toLocaleDateString("es-MX", {
            dateStyle: "full"
        })
    );

    texto("anio-actual", new Date().getFullYear());

    texto("total-convenios", convenios.length);

    const estados = Object.keys(ESTADOS);

    const cantidades = estados.map(e =>

        convenios.filter(
            c => obtenerEstado(c) === e
        ).length
    );

    [
        "total-vigentes",
        "total-por-vencer",
        "total-vencidos",
        "total-pendientes",
        "total-sin-vigencia"

    ].forEach((id, i) => texto(id, cantidades[i]));

    const alertas = obtenerAlertas();

    texto(
        "contador-notificaciones",
        alertas.length
    );

    $("lista-alertas").innerHTML = alertas

        .slice(0, 5)
        .map(crearAlerta)
        .join("") || "<p>No hay alertas pendientes.</p>";

    $("lista-notificaciones").innerHTML = alertas

        .map(crearAlerta)
        .join("") || "<p>No hay notificaciones.</p>";

    $("actividad-reciente").innerHTML = actividad

        .slice(0, 8)

        .map(a => `
            <div class="actividad-item">

                <div class="actividad-contenido">

                    <strong>${escapar(a.accion)}</strong>

                    <small>${escapar(a.nombre)}</small>

                </div>

                <time>

                    ${escapar(
                        new Date(a.fecha)
                            .toLocaleString("es-MX")
                    )}

                </time>

            </div>
        `).join("") || "<p>Sin actividad registrada.</p>";

    renderizarTabla();

    renderizarRenovaciones();

    renderizarDocumentos();

    actualizarBaseDatos();

    actualizarGraficas(estados, cantidades);
}

/* =====================================================
   13. MÓDULO DE RENOVACIONES
===================================================== */

function renderizarRenovaciones() {

    $("tabla-renovaciones").innerHTML = [...convenios]

        .sort((a, b) =>

            (diasRestantes(a) ?? Infinity) -
            (diasRestantes(b) ?? Infinity)
        )

        .map(c => `
            <tr>

                <td>${escapar(c.nombre)}</td>

                <td>
                    ${formatoFecha(c.fechaVencimiento)}
                </td>

                <td>${escapar(plazo(c))}</td>

                <td>${etiquetaEstado(c)}</td>

                <td>
                    ${escapar(c.contacto.responsable || "—")}
                </td>

                <td>

                    ${boton(
                        c,
                        "renovar",
                        "fa-calendar-check",
                        "Renovar"
                    )}

                </td>

            </tr>
        `).join("") || tablaVacia(6);
}

/* =====================================================
   14. MÓDULO DE DOCUMENTOS
===================================================== */

function rutaSegura(s) {

    if (!s) return "";

    try {

        const url = new URL(
            s,
            configuracion.portal || location.href
        );

        return ["http:", "https:"].includes(url.protocol)
            ? url.href
            : "";

    } catch {

        return "";
    }
}

function renderizarDocumentos() {

    $("tabla-documentos").innerHTML = convenios

        .map(c => {

            const ruta = rutaSegura(c.documento);

            return `
                <tr>

                    <td>${escapar(c.nombre)}</td>

                    <td>

                        ${escapar(
                            c.nombreDocumento || "Sin documento"
                        )}

                    </td>

                    <td>
                        ${escapar(c.documento || "—")}
                    </td>

                    <td>

                        ${c.publicarDocumento
                            ? "Autorizada"
                            : "No autorizada"}

                    </td>

                    <td>

                        <div class="acciones-tabla">

                            ${ruta ? `

                                <a class="btn-accion ver"
                                   href="${escapar(ruta)}"
                                   target="_blank"
                                   rel="noopener noreferrer"
                                   title="Abrir documento">

                                    <i class="fa-solid fa-file-pdf"></i>

                                </a>

                            ` : ""}

                            ${boton(
                                c,
                                "editar",
                                "fa-pen",
                                "Editar documento"
                            )}

                        </div>

                    </td>

                </tr>
            `;

        }).join("") || tablaVacia(5);
}

/* =====================================================
   15. INFORMACIÓN DE LA BASE DE DATOS
===================================================== */

function actualizarBaseDatos() {

    const publicos = convenios.filter(

        c => c.visibilidad === "publico"

    ).length;

    texto("datos-total", convenios.length);

    texto("datos-publicos", publicos);

    texto(
        "datos-internos",
        convenios.length - publicos
    );

    let ultima = null;

    try {

        ultima = leerLocal(
            CONFIG.actualizacion,
            null
        );

    } catch {}

    texto(
        "ultima-actualizacion",

        ultima
            ? new Date(ultima).toLocaleString("es-MX")
            : "Sin registro"
    );
}

/* =====================================================
   16. CAMPOS DINÁMICOS DEL FORMULARIO
===================================================== */

function agregarCampo(
    prefijo,
    clave,
    campos,
    datos = {}
) {

    const fragmento = $("plantilla-" + prefijo)

        .content.cloneNode(true);

    const item = fragmento.querySelector(
        "." + prefijo + "-item"
    );

    for (const f of campos) {

        const elemento = item.querySelector(
            "." + prefijo + "-" + f
        );

        if (f === "verificado") {

            elemento.checked = datos[f] === true;

        } else {

            elemento.value = datos[f] ?? "";
        }
    }

    item.querySelector(
        ".eliminar-" + prefijo
    ).onclick = () => {

        item.remove();

        cambiosPendientes = true;
    };

    $("contenedor-" + clave).append(fragmento);
}

/* =====================================================
   17. CÁLCULO AUTOMÁTICO EN EL FORMULARIO
===================================================== */

function actualizarEstadoFormulario() {

    const c = {

        fechaInicio: valor("fecha-inicio"),

        fechaVencimiento: valor("fecha-vencimiento")
    };

    const estado = obtenerEstado(c);

    $("estado-calculado").className =
        "estado-calculado " + estado;

    texto("estado-calculado", ESTADOS[estado]);

    texto("dias-restantes", plazo(c));

    $("fecha-vencimiento").min = c.fechaInicio;
}

/* =====================================================
   18. LIMPIAR FORMULARIO
===================================================== */

function limpiarFormulario() {

    $("formulario-convenio").reset();

    asignar("convenio-id", "");

    GRUPOS.forEach(([p, k]) =>

        $("contenedor-" + k).replaceChildren()
    );

    urlsTemporales.forEach(u =>

        URL.revokeObjectURL(u)
    );

    urlsTemporales = [];

    $("vista-previa-archivos").replaceChildren();

    agregarCampo(...GRUPOS[0]);

    texto(
        "titulo-formulario",
        "Registrar nuevo convenio"
    );

    texto(
        "guardar-convenio",
        "Guardar convenio"
    );

    actualizarEstadoFormulario();

    cambiosPendientes = false;
}

/* =====================================================
   19. OBTENER INFORMACIÓN DEL FORMULARIO
===================================================== */

function obtenerFormulario() {

    const id = valor("convenio-id");

    const anterior = convenios.find(
        c => c.id === id
    );

    const r = {

        id: id || generarID(),

        contacto: {},

        fechaCreacion: anterior?.fechaCreacion,

        fechaModificacion: new Date().toISOString()
    };

    for (const [k, v] of Object.entries(CAMPOS)) {

        r[k] = valor(v);
    }

    for (const [k, v] of Object.entries(CONTACTOS)) {

        r.contacto[k] = valor(v);
    }

    for (const [p, k, campos] of GRUPOS) {

        r[k] = $$("." + p + "-item")

            .map(item =>

                Object.fromEntries(

                    campos.map(f => {

                        const e = item.querySelector(
                            "." + p + "-" + f
                        );

                        return [

                            f,

                            f === "verificado"
                                ? e.checked
                                : e.value.trim()
                        ];
                    })
                )
            )

            .filter(x =>

                Object.values(x).some(
                    v => typeof v === "string" && v
                )
            );
    }

    r.requisitos = valor("requisitos")

        .split("\n")

        .map(x => x.trim())

        .filter(Boolean);

    r.visibilidad = document.querySelector(

        '[name="visibilidad"]:checked'

    )?.value || "interno";

    r.publicarDocumento =
        $("publicar-documento").checked;

    return normalizarConvenio(r);
}

/* =====================================================
   20. EDITAR Y RENOVAR CONVENIOS
===================================================== */

function editarConvenio(c, renovar = false) {

    if (
        cambiosPendientes &&
        !confirm("¿Descartar los cambios actuales?")
    ) {
        return;
    }

    limpiarFormulario();

    asignar("convenio-id", c.id);

    for (const [k, v] of Object.entries(CAMPOS)) {

        asignar(v, c[k]);
    }

    for (const [k, v] of Object.entries(CONTACTOS)) {

        asignar(
            v,

            k === "correo"

                ? c.contacto[k].replace(/\s*\/\s*/g, ",")

                : c.contacto[k]
        );
    }

    asignar(
        "requisitos",
        c.requisitos.join("\n")
    );

    for (const g of GRUPOS) {

        $("contenedor-" + g[1]).replaceChildren();

        c[g[1]].forEach(d =>

            agregarCampo(...g, d)
        );
    }

    document.querySelector(

        `[name="visibilidad"][value="${c.visibilidad}"]`

    ).checked = true;

    $("publicar-documento").checked =
        c.publicarDocumento;

    texto(
        "titulo-formulario",
        renovar ? "Renovar convenio" : "Editar convenio"
    );

    texto("guardar-convenio", "Guardar cambios");

    actualizarEstadoFormulario();

    mostrarSeccion("nuevo-convenio");

    if (renovar) {

        notificar(
            "Actualiza las fechas y el documento de renovación.",
            "info"
        );
    }
}

/* =====================================================
   21. VISTA PREVIA Y DETALLES
===================================================== */

function mostrarDetalles(c) {

    const contenedor = $("contenido-modal-detalles");

    contenedor.replaceChildren();

    const titulo = document.createElement("h2");

    titulo.textContent = c.nombre;

    contenedor.append(titulo);

    const detalle = document.createElement("div");

    detalle.style.whiteSpace = "pre-wrap";

    detalle.textContent = [

        "Folio: " + c.folio,

        "Estado: " + ESTADOS[obtenerEstado(c)],

        "Categoría: " + CATEGORIAS[c.categoria],

        "Descripción: " + c.descripcion,

        "Beneficiarios: " + c.publico,

        "Fecha del documento: " +
            formatoFecha(c.fechaDocumento),

        "Fecha de firma: " +
            formatoFecha(c.fechaFirma),

        "Inicio: " + formatoFecha(c.fechaInicio),

        "Vencimiento: " +
            formatoFecha(c.fechaVencimiento),

        "",

        "BENEFICIOS",

        ...c.beneficios.map(b =>

            Object.values(b).join(" ")
        ),

        "",

        "REQUISITOS",

        ...c.requisitos,

        "",

        "RENOVACIÓN",

        ...c.renovacion.map(b =>

            Object.values(b).join(" ")
        ),

        "",

        "EXCEPCIONES",

        c.excepciones,

        "",

        "CONTACTO",

        ...Object.values(c.contacto).filter(Boolean),

        "",

        "PROGRAMAS Y RVOE",

        ...c.rvoe.map(b =>

            [
                b.programa,
                b.nivel,
                b.modalidad,
                b.numero,
                b.fecha,
                b.verificado
                    ? "Verificado"
                    : "Pendiente de verificar"
            ].join(" | ")
        ),

        "",

        "DOCUMENTO",

        c.nombreDocumento,

        c.documento,

        "",

        "OBSERVACIONES",

        c.observaciones,

        "",

        "NOTAS INTERNAS",

        c.notasInternas

    ].join("\n");

    contenedor.append(detalle);

    $("modal-detalles").showModal();
}

/* =====================================================
   22. DESCARGA DE ARCHIVOS
===================================================== */

function descargarArchivo(nombre, contenido, tipo) {

    const url = URL.createObjectURL(

        new Blob([contenido], { type: tipo })
    );

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download = nombre;

    document.body.append(enlace);

    enlace.click();

    enlace.remove();

    setTimeout(
        () => URL.revokeObjectURL(url),
        1000
    );
}

/* =====================================================
   23. IMPORTAR BASE DE DATOS JSON
===================================================== */

async function importarJSON() {

    try {

        const archivo = $("archivo-json").files[0];

        if (!archivo) {

            throw new Error(
                "Selecciona un archivo JSON."
            );
        }

        const datos = JSON.parse(
            await archivo.text()
        );

        const registros = procesarJSON(datos);

        const nuevos = registros.filter(c =>

            !convenios.some(r =>

                r.id === c.id ||

                normalizar(r.folio) === normalizar(c.folio)
            )
        );

        const duplicados =
            registros.length - nuevos.length;

        const aviso = errorCarga

            ? "La base local no pudo cargarse. Esta importación reemplazará su contenido.\n\n"

            : "";

        if (!confirm(

            aviso +

            `Agregar ${nuevos.length} convenios.\n` +

            `Omitir ${duplicados} duplicados.\n\n` +

            "¿Deseas continuar?"

        )) {
            return;
        }

        if (guardarDatos(

            [...convenios, ...nuevos],

            "Importación JSON",

            `${nuevos.length} registros`,

            true

        )) {

            $("archivo-json").value = "";

            notificar(
                "Importación completada correctamente."
            );
        }

    } catch (error) {

        notificar(error.message, "error");
    }
}

/* =====================================================
   24. EXPORTAR RESPALDO ADMINISTRATIVO
===================================================== */

function exportarRespaldo() {

    if (errorCarga) {

        notificar(
            "No se puede exportar una base que no se cargó correctamente.",
            "error"
        );

        return;
    }

    const datos = {

        version: 1,

        institucion: configuracion.institucion,

        fechaExportacion: new Date().toISOString(),

        convenios
    };

    descargarArchivo(

        "respaldo_administrativo_UMP.json",

        JSON.stringify(datos, null, 4),

        "application/json"
    );

    notificar(
        "Respaldo administrativo generado."
    );
}

/* =====================================================
   25. EXPORTAR JSON PARA EL PORTAL PÚBLICO
===================================================== */

function exportarPublico() {

    if (errorCarga) {

        notificar(
            "Recupera primero la base de datos.",
            "error"
        );

        return;
    }

    const registros = convenios.filter(

        c => c.visibilidad === "publico"
    );

    if (!confirm(

        `Exportar ${registros.length} convenios públicos.\n\n` +

        "Confirma que los datos de contacto, beneficios, " +

        "observaciones y documentos están autorizados " +

        "para su difusión."

    )) {
        return;
    }

    const datos = registros.map(c => {

        const r = {};

        for (const k of Object.keys(CAMPOS)) {

            if (k !== "notasInternas") {

                r[k] = c[k];
            }
        }

        Object.assign(r, {

            id: c.id,

            fechaCarta: c.fechaDocumento,

            beneficios: c.beneficios,

            requisitos: c.requisitos,

            renovacion: c.renovacion,

            rvoe: c.rvoe,

            contacto: c.contacto
        });

        const equivalencias = {

            bolsa: "bolsa-trabajo",

            practicas: "practicas-profesionales",

            servicio: "servicio-social"
        };

        r.categoria =
            equivalencias[c.categoria] || c.categoria;

        if (!c.publicarDocumento) {

            r.documento = "";

            r.nombreDocumento = "";
        }

        return r;
    });

    descargarArchivo(

        "convenios.json",

        JSON.stringify(datos, null, 4),

        "application/json"
    );

    notificar(
        "JSON público generado. Falta publicarlo en GitHub."
    );
}

/* =====================================================
   26. REPORTES COMPATIBLES CON EXCEL
===================================================== */

function exportarCSV(tipo) {

    if (errorCarga) {

        notificar(
            "Recupera primero la base de datos.",
            "error"
        );

        return;
    }

    const registros = tipo === "renovaciones"

        ? obtenerAlertas()

        : convenios;

    const filas = [

        [
            "Institución",
            "Siglas",
            "Folio",
            "Categoría",
            "Inicio",
            "Vencimiento",
            "Estado",
            "Días restantes",
            "Responsable",
            "Correo",
            "Teléfono",
            "Visibilidad"
        ],

        ...registros.map(c => [

            c.nombre,
            c.siglas,
            c.folio,
            CATEGORIAS[c.categoria],
            c.fechaInicio,
            c.fechaVencimiento,
            ESTADOS[obtenerEstado(c)],
            diasRestantes(c),
            c.contacto.responsable,
            c.contacto.correo,
            c.contacto.telefono,
            c.visibilidad
        ])
    ];

    const contenido = "\uFEFF" + filas

        .map(fila => fila.map(v => {

            let s = str(v);

            if (/^\s*[=+\-@]/.test(s)) {

                s = "'" + s;
            }

            return '"' + s.replace(/"/g, '""') + '"';

        }).join(","))

        .join("\r\n");

    descargarArchivo(

        "Reporte_UMP_" + tipo + ".csv",

        contenido,

        "text/csv;charset=utf-8"
    );

    notificar("Reporte generado correctamente.");
}

/* =====================================================
   27. CONFIGURACIÓN DEL SISTEMA
===================================================== */

function cargarConfiguracionFormulario() {

    const campos = {

        institucion: "config-institucion",

        area: "config-area",

        diasAlerta: "config-alerta",

        portal: "config-portal"
    };

    for (const [k, id] of Object.entries(campos)) {

        asignar(id, configuracion[k]);
    }

    const enlace = $("enlace-portal-publico");

    const url = rutaSegura(configuracion.portal);

    enlace.hidden = !url;

    if (url) {

        enlace.href = url;

    } else {

        enlace.removeAttribute("href");
    }
}

/* =====================================================
   28. SELECCIÓN DE PDF Y LOGOTIPOS
===================================================== */

function configurarArchivos() {

    $("ruta-documento").oninput = () => {

        $("publicar-documento").checked = false;
    };

    const archivos = [

        ["archivo-pdf", "ruta-documento", "documentos"],

        ["archivo-logo", "ruta-logo", "img"]
    ];

    for (const [id, ruta, carpeta] of archivos) {

        $(id).onchange = () => {

            const f = $(id).files[0];

            if (!f) return;

            const valido = id === "archivo-pdf"

                ? /\.pdf$/i.test(f.name)

                : /^image\/(png|jpeg|webp)$/.test(f.type);

            if (!valido) {

                notificar(
                    "Archivo no válido.",
                    "error"
                );

                $(id).value = "";

                return;
            }

            const nombre = f.name.replace(
                /[^a-zA-Z0-9._-]/g,
                "_"
            );

            asignar(
                ruta,
                "./" + carpeta + "/" + nombre
            );

            if (id === "archivo-pdf") {

                asignar(
                    "nombre-documento",
                    f.name
                );

                $("publicar-documento").checked = false;
            }

            const url = URL.createObjectURL(f);

            urlsTemporales.push(url);

            const enlace = document.createElement("a");

            enlace.href = url;

            enlace.target = "_blank";

            enlace.rel = "noopener noreferrer";

            enlace.textContent =
                "Vista previa: " + f.name;

            $("vista-previa-archivos").append(

                enlace,

                document.createElement("br")
            );

            cambiosPendientes = true;

            notificar(

                "Archivo seleccionado. La subida al repositorio es manual.",

                "advertencia"
            );
        };
    }
}

/* =====================================================
   29. EVENTOS DE NAVEGACIÓN
===================================================== */

function configurarNavegacion() {

    $$("[data-seccion], [data-ir]").forEach(b => {

        b.onclick = () => {

            const id =
                b.dataset.seccion || b.dataset.ir;

            if (id === "nuevo-convenio") {

                if (
                    cambiosPendientes &&
                    !confirm("¿Descartar cambios?")
                ) {
                    return;
                }

                limpiarFormulario();
            }

            mostrarSeccion(id);
        };
    });

    $("toggle-sidebar").onclick = () => {

        const abierto = $("sidebar")

            .classList.toggle("abierto");

        document.body.classList.toggle(

            "sidebar-abierto",

            abierto
        );

        $("toggle-sidebar").setAttribute(

            "aria-expanded",

            String(abierto)
        );
    };
}

/* =====================================================
   30. EVENTOS DEL FORMULARIO
===================================================== */

function configurarFormulario() {

    for (const g of GRUPOS) {

        $("agregar-" + g[0]).onclick = () => {

            agregarCampo(...g);

            cambiosPendientes = true;
        };
    }

    $("formulario-convenio").oninput = () => {

        cambiosPendientes = true;

        actualizarEstadoFormulario();
    };

    $("formulario-convenio").onchange = () => {

        cambiosPendientes = true;

        actualizarEstadoFormulario();
    };

    $("formulario-convenio").onsubmit = e => {

        e.preventDefault();

        try {

            const c = validarConvenio(
                obtenerFormulario()
            );

            const duplicado = convenios.some(r =>

                r.id !== c.id &&

                normalizar(r.folio) === normalizar(c.folio)
            );

            if (duplicado) {

                throw new Error(
                    "El folio del convenio ya existe."
                );
            }

            const existe = convenios.some(

                r => r.id === c.id
            );

            const registros = existe

                ? convenios.map(

                    r => r.id === c.id ? c : r
                )

                : [...convenios, c];

            if (guardarDatos(

                registros,

                existe
                    ? "Convenio actualizado"
                    : "Convenio registrado",

                c.nombre

            )) {

                limpiarFormulario();

                mostrarSeccion("convenios");

                notificar(
                    "Convenio guardado correctamente."
                );
            }

        } catch (error) {

            notificar(error.message, "error");
        }
    };

    $("cancelar-formulario").onclick = () => {

        if (
            !cambiosPendientes ||
            confirm("¿Descartar los cambios?")
        ) {

            limpiarFormulario();

            mostrarSeccion("convenios");
        }
    };

    $("vista-previa").onclick = () => {

        if (
            $("formulario-convenio").reportValidity()
        ) {

            mostrarDetalles(
                obtenerFormulario()
            );
        }
    };
}

/* =====================================================
   31. ACCIONES DE LAS TABLAS
===================================================== */

function configurarAcciones() {

    document.addEventListener("click", e => {

        const b = e.target.closest("[data-accion]");

        if (!b) return;

        const c = convenios.find(

            r => r.id === b.dataset.id
        );

        if (!c) return;

        if ($("modal-notificaciones").open) {

            $("modal-notificaciones").close();
        }

        switch (b.dataset.accion) {

            case "ver":

                mostrarDetalles(c);

                break;

            case "editar":

                editarConvenio(c);

                break;

            case "renovar":

                editarConvenio(c, true);

                break;

            case "eliminar":

                texto(
                    "titulo-confirmacion",
                    "Eliminar convenio"
                );

                texto(
                    "mensaje-confirmacion",
                    "¿Deseas eliminar " + c.nombre + "?"
                );

                accionPendiente = () => {

                    if (guardarDatos(

                        convenios.filter(

                            r => r.id !== c.id
                        ),

                        "Convenio eliminado",

                        c.nombre

                    )) {

                        notificar(
                            "Convenio eliminado."
                        );
                    }
                };

                $("modal-confirmacion").showModal();

                break;
        }
    });

    const filtros = [

        "buscar-convenio",

        "filtro-categoria",

        "filtro-estado",

        "filtro-publicacion"
    ];

    for (const id of filtros) {

        $(id).addEventListener(

            id === "buscar-convenio"
                ? "input"
                : "change",

            () => {

                pagina = 1;

                renderizarTabla();
            }
        );
    }

    $("limpiar-filtros").onclick = () => {

        asignar("buscar-convenio", "");

        for (const id of filtros.slice(1)) {

            asignar(id, "todos");
        }

        pagina = 1;

        renderizarTabla();
    };

    $("pagina-anterior").onclick = () => {

        pagina--;

        renderizarTabla();
    };

    $("pagina-siguiente").onclick = () => {

        pagina++;

        renderizarTabla();
    };
}

/* =====================================================
   32. VENTANAS MODALES
===================================================== */

function configurarModales() {

    $$("[data-cerrar]").forEach(b => {

        b.onclick = () =>

            $(b.dataset.cerrar).close();
    });

    $("confirmar-accion").onclick = () => {

        const accion = accionPendiente;

        accionPendiente = null;

        $("modal-confirmacion").close();

        accion?.();
    };

    $("modal-confirmacion").onclose = () => {

        accionPendiente = null;
    };

    $("btn-notificaciones").onclick = () => {

        $("modal-notificaciones").showModal();
    };

    $$(".modal").forEach(modal => {

        modal.addEventListener("click", e => {

            if (e.target !== modal) return;

            const rect = modal.getBoundingClientRect();

            const fuera =

                e.clientX < rect.left ||

                e.clientX > rect.right ||

                e.clientY < rect.top ||

                e.clientY > rect.bottom;

            if (fuera) {

                modal.close();
            }
        });
    });
}

/* =====================================================
   33. EVENTOS DE BASE DE DATOS Y REPORTES
===================================================== */

function configurarBaseDatos() {

    $("importar-json").onclick = importarJSON;

    $("exportar-respaldo").onclick = exportarRespaldo;

    $("exportar-publico").onclick = exportarPublico;

    for (const tipo of [

        "directorio",

        "vigencias",

        "renovaciones"

    ]) {

        $("exportar-" + tipo).onclick = () => {

            exportarCSV(tipo);
        };
    }

    $("formulario-configuracion").onsubmit = e => {

        e.preventDefault();

        try {

            let portal = valor("config-portal");

            if (portal) {

                const url = new URL(portal);

                if (
                    !["http:", "https:"].includes(url.protocol)
                ) {

                    throw new Error("URL inválida.");
                }

                if (url.search || url.hash) {

                    throw new Error(
                        "Utiliza la dirección principal del portal."
                    );
                }

                portal = portal.replace(/\/+$/, "") + "/";
            }

            const nueva = {

                institucion: valor("config-institucion"),

                area: valor("config-area"),

                diasAlerta: Math.max(

                    1,

                    Math.min(

                        365,

                        Number(valor("config-alerta")) || 30
                    )
                ),

                portal
            };

            localStorage.setItem(

                CONFIG.configuracion,

                JSON.stringify(nueva)
            );

            configuracion = nueva;

            cargarConfiguracionFormulario();

            actualizarTodo();

            notificar(
                "Configuración guardada correctamente."
            );

        } catch (error) {

            notificar(error.message, "error");
        }
    };
}

/* =====================================================
   34. INICIALIZACIÓN DEL SISTEMA
===================================================== */

async function iniciarSistema() {

    // Cargar automáticamente la base JSON.

    await cargarDatos();

    // Preparar el formulario.

    limpiarFormulario();

    cargarConfiguracionFormulario();

    // Activar todos los módulos.

    configurarNavegacion();

    configurarFormulario();

    configurarAcciones();

    configurarModales();

    configurarArchivos();

    configurarBaseDatos();

    // Mostrar el Dashboard.

    mostrarSeccion("dashboard");

    // Actualizar vigencias cada minuto.

    setInterval(() => {

        actualizarTodo();

        actualizarEstadoFormulario();

    }, 60000);

    // Evitar salir con cambios sin guardar.

    window.addEventListener("beforeunload", e => {

        if (cambiosPendientes) {

            e.preventDefault();

            e.returnValue = "";
        }
    });

    console.log(
        "Sistema de Administración de Convenios UMP iniciado."
    );

    console.log(
        "Base de datos:",
        CONFIG.archivoJSON
    );

    console.log(
        "Total de convenios:",
        convenios.length
    );
}

document.addEventListener(

    "DOMContentLoaded",

    iniciarSistema
);

/* =====================================================
   FIN DEL SISTEMA ADMINISTRATIVO
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
===================================================== */
