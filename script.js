"use strict";

/* =====================================================
   SISTEMA DE GESTIÓN Y CONTROL DE CONVENIOS
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
===================================================== */


/* =====================================================
   CONFIGURACIÓN GENERAL
===================================================== */

const CONFIG = {

    archivoJSON: "./data/convenios.json",

    diasPorVencer: 30,

    registrosPorPagina: 5,

    mostrarDemostraciones: true,

    ejemplosPorUbicacion: 4,

    pdfJS:
        "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs",

    pdfWorker:
        "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs"

};


/* =====================================================
   VARIABLES DEL SISTEMA
===================================================== */

let convenios = [];

let datosGenerales = {};

let categoriaSeleccionada = "";

let ubicacionSeleccionada = "";

let seccionActual = "dashboard";

let seccionAnterior = "convenios";

let convenioSeleccionado = null;

let paginaActual = 1;

let paginaUbicacion = 1;

let vistaActual = "tabla";

let datosCargados = false;


/* =====================================================
   CATEGORÍAS
===================================================== */

const CATEGORIAS = {

    "prepas-semillero": {
        nombre: "Prepas semillero",
        icono: "fa-school",
        ejemplo: "Preparatoria",
        contador: "cantidad-prepas"
    },

    "gubernamentales": {
        nombre: "Gubernamentales",
        icono: "fa-landmark",
        ejemplo: "Institución gubernamental",
        contador: "cantidad-gubernamentales"
    },

    "empresariales": {
        nombre: "Empresariales",
        icono: "fa-building",
        ejemplo: "Empresa",
        contador: "cantidad-empresarial"
    },

    "beneficios": {
        nombre: "Beneficios a comunidad UMP",
        icono: "fa-handshake",
        ejemplo: "Empresa de beneficios",
        contador: "cantidad-beneficios"
    },

    "academico": {
        nombre: "Académico",
        icono: "fa-graduation-cap",
        ejemplo: "Institución académica",
        contador: "cantidad-academicos"
    },

    "intercambio": {
        nombre: "Intercambio",
        icono: "fa-globe",
        ejemplo: "Institución de intercambio",
        contador: "cantidad-intercambio"
    },

    "servicio-social": {
        nombre: "Servicio Social",
        icono: "fa-hand-holding-heart",
        ejemplo: "Organización de servicio social",
        contador: "cantidad-servicio"
    },

    "practicas-profesionales": {
        nombre: "Prácticas Profesionales",
        icono: "fa-briefcase",
        ejemplo: "Institución de prácticas",
        contador: "cantidad-practicas"
    },

    "bolsa-de-trabajo": {
        nombre: "Bolsa de Trabajo",
        icono: "fa-user-tie",
        ejemplo: "Empresa de bolsa de trabajo",
        contador: "cantidad-bolsa"
    }

};


/* =====================================================
   ALCALDÍAS Y UBICACIONES
===================================================== */

const UBICACIONES = {

    "alvaro-obregon": "Álvaro Obregón",

    "azcapotzalco": "Azcapotzalco",

    "benito-juarez": "Benito Juárez",

    "coyoacan": "Coyoacán",

    "cuajimalpa": "Cuajimalpa",

    "cuauhtemoc": "Cuauhtémoc",

    "gustavo-a-madero": "Gustavo A. Madero",

    "iztacalco": "Iztacalco",

    "iztapalapa": "Iztapalapa",

    "magdalena-contreras": "Magdalena Contreras",

    "miguel-hidalgo": "Miguel Hidalgo",

    "milpa-alta": "Milpa Alta",

    "tlahuac": "Tláhuac",

    "tlalpan": "Tlalpan",

    "venustiano-carranza": "Venustiano Carranza",

    "xochimilco": "Xochimilco",

    "estado-de-mexico": "Estado de México",

    "otros": "Otras ubicaciones",

    "todos": "Todas las ubicaciones"

};


/* =====================================================
   ESTADOS DE LOS CONVENIOS
===================================================== */

const ESTADOS = {

    vigente: {
        nombre: "Vigente",
        icono: "fa-circle-check"
    },

    "por-vencer": {
        nombre: "Por vencer",
        icono: "fa-clock"
    },

    vencido: {
        nombre: "Vencido",
        icono: "fa-circle-xmark"
    },

    indefinido: {
        nombre: "Indefinido",
        icono: "fa-infinity"
    },

    pendiente: {
        nombre: "Pendiente",
        icono: "fa-calendar"
    },

    "sin-vigencia": {
        nombre: "Sin vigencia",
        icono: "fa-circle-question"
    }

};


/* =====================================================
   FUNCIONES AUXILIARES
===================================================== */

function $(selector) {

    return document.querySelector(selector);

}


function $$(selector) {

    return Array.from(
        document.querySelectorAll(selector)
    );

}


function elemento(id) {

    return document.getElementById(id);

}


function escribir(id, contenido) {

    const item = elemento(id);

    if (item) {

        item.textContent = contenido ?? "";

    }

}


function contenidoHTML(id, contenido) {

    const item = elemento(id);

    if (item) {

        item.innerHTML = contenido;

    }

}


function mostrar(id, visible = true) {

    const item = elemento(id);

    if (item) {

        item.hidden = !visible;

    }

}


function escuchar(id, evento, funcion) {

    const item = elemento(id);

    if (item) {

        item.addEventListener(evento, funcion);

    }

}


function valor(id, defecto = "") {

    return elemento(id)?.value ?? defecto;

}


function asignarValor(id, contenido) {

    const item = elemento(id);

    if (item) {

        item.value = contenido;

    }

}


function deshabilitar(id, estado) {

    const item = elemento(id);

    if (item) {

        item.disabled = estado;

    }

}


function escapar(texto) {

    return String(texto ?? "")

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}


function normalizar(texto) {

    return String(texto ?? "")

        .normalize("NFD")

        .replace(/[\u0300-\u036f]/g, "")

        .toLowerCase()

        .trim();

}


function clave(texto) {

    return normalizar(texto)

        .replace(/[^a-z0-9]+/g, "-")

        .replace(/^-|-$/g, "");

}


function lista(datos) {

    return Array.isArray(datos) ? datos : [];

}


function textoDisponible(texto) {

    return texto === undefined ||
        texto === null ||
        texto === ""

        ? "No registrado"

        : String(texto);

}


function rutaSegura(ruta) {

    if (!ruta) return "";

    try {

        const url = new URL(ruta, document.baseURI);

        if (
            url.origin === window.location.origin &&
            ["http:", "https:"].includes(url.protocol)
        ) {

            return url.href;

        }

    } catch (error) {

        console.warn("Ruta incorrecta:", ruta);

    }

    return "";

}


/* =====================================================
   NORMALIZACIÓN DE CATEGORÍAS
===================================================== */

function categoriaClave(categoria) {

    const texto = clave(categoria);

    if (CATEGORIAS[texto]) return texto;

    if (texto.includes("prepa")) {

        return "prepas-semillero";

    }

    if (texto.includes("gubernamental")) {

        return "gubernamentales";

    }

    if (texto.includes("empresarial")) {

        return "empresariales";

    }

    if (texto.includes("beneficio")) {

        return "beneficios";

    }

    if (texto.includes("intercambio")) {

        return "intercambio";

    }

    if (texto.includes("academico")) {

        return "academico";

    }

    if (texto.includes("servicio-social")) {

        return "servicio-social";

    }

    if (texto.includes("practica")) {

        return "practicas-profesionales";

    }

    if (texto.includes("bolsa")) {

        return "bolsa-de-trabajo";

    }

    return texto;

}


function nombreCategoria(categoria) {

    return CATEGORIAS[categoriaClave(categoria)]?.nombre

        || categoria

        || "Convenios";

}


function ubicacionClave(ubicacion) {

    const texto = clave(ubicacion);

    if (UBICACIONES[texto]) return texto;

    if (texto.includes("magdalena-contreras")) {

        return "magdalena-contreras";

    }

    if (texto.includes("estado-de-mexico")) {

        return "estado-de-mexico";

    }

    if (texto === "edomex") {

        return "estado-de-mexico";

    }

    if (texto.includes("otra")) {

        return "otros";

    }

    return texto || "otros";

}


function nombreUbicacion(ubicacion) {

    return UBICACIONES[ubicacionClave(ubicacion)]

        || ubicacion

        || "Sin ubicación";

}


/* =====================================================
   INICIO DEL SISTEMA
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    iniciarPortal
);


async function iniciarPortal() {

    configurarNavegacion();

    configurarFiltros();

    configurarPaginacion();

    configurarVisorPDF();

    cargarFiltroUbicaciones();

    cambiarSeccion("dashboard");

    aplicarVista("tabla");

    escribir(
        "anio-actual",
        new Date().getFullYear()
    );

    await cargarConvenios();

    actualizarIndicadores();

    setInterval(() => {

        if (!datosCargados) return;

        actualizarIndicadores();

        if (seccionActual === "convenios") {

            mostrarConveniosUbicacion();

        }

        if (seccionActual === "consulta") {

            mostrarConvenios();

        }

        if (seccionActual === "documentos") {

            mostrarDocumentos();

        }

        actualizarVigenciaDetalle();

    }, 60000);

}


/* =====================================================
   NAVEGACIÓN PRINCIPAL
===================================================== */

function configurarNavegacion() {

    document.addEventListener("click", evento => {

        const boton = evento.target.closest(

            "button, [data-seccion], [data-ir], " +

            "[data-categoria], [data-ubicacion], " +

            "[data-consultar], [data-pdf], " +

            "[data-cerrar], [data-vista], " +

            "[data-beneficio], [data-programa], " +

            "[data-pagina-ubicacion]"

        );

        if (!boton || boton.disabled) return;


        if (boton.dataset.consultar) {

            abrirDetalle(boton.dataset.consultar);

            return;

        }


        if (boton.dataset.pdf) {

            abrirPDF(

                boton.dataset.pdf,

                Number(boton.dataset.documento || 0)

            );

            return;

        }


        if (boton.dataset.cerrar) {

            const modal = elemento(boton.dataset.cerrar);

            if (modal?.open) modal.close();

            return;

        }


        if (boton.dataset.categoria) {

            seleccionarCategoria(
                boton.dataset.categoria
            );

            return;

        }


        if (boton.dataset.ubicacion) {

            seleccionarUbicacion(
                boton.dataset.ubicacion
            );

            return;

        }


        if (boton.dataset.vista) {

            aplicarVista(boton.dataset.vista);

            return;

        }


        if (boton.dataset.paginaUbicacion) {

            paginaUbicacion = Number(
                boton.dataset.paginaUbicacion
            );

            mostrarConveniosUbicacion();

            return;

        }


        if (boton.dataset.beneficio) {

            seleccionarCategoria("beneficios");

            return;

        }


        if (boton.dataset.programa) {

            cambiarSeccion("ubicacion");

            return;

        }


        if (boton.dataset.ir) {

            cambiarSeccion(boton.dataset.ir);

            return;

        }


        if (boton.dataset.seccion) {

            cambiarSeccion(boton.dataset.seccion);

        }

    });


    escuchar("btn-menu", "click", () => {

        const sidebar = elemento("sidebar");

        if (!sidebar) return;

        const abierto = sidebar.classList.toggle("abierto");

        elemento("btn-menu")?.setAttribute(

            "aria-expanded",

            String(abierto)

        );

    });


    escuchar(
        "ficha-regresar",
        "click",
        regresarDetalle
    );


    escuchar(
        "prepa-regresar",
        "click",
        regresarDetalle
    );


    escuchar("ficha-ver-pdf", "click", () => {

        if (convenioSeleccionado) {

            abrirPDF(convenioSeleccionado.id, 0);

        }

    });


    escuchar("continuar-programa", "click", () => {

        cambiarSeccion("ubicacion");

    });


    escuchar("selector-programa", "change", () => {

        deshabilitar(

            "continuar-programa",

            !valor("selector-programa")

        );

    });

}


/* =====================================================
   CAMBIAR DE SECCIÓN
===================================================== */

function cambiarSeccion(id) {

    const equivalencias = {

        inicio: "dashboard",

        instituciones: "catalogos",

        listado: "convenios",

        categorias: "dashboard"

    };

    id = equivalencias[id] || id;

    const destino = elemento(id);

    if (!destino) {

        console.warn("Sección no encontrada:", id);

        return;

    }

    $$(".seccion").forEach(seccion => {

        const activa = seccion.id === id;

        seccion.classList.toggle("activo", activa);

        seccion.hidden = !activa;

    });

    destino.hidden = false;

    destino.classList.add("activo");

    seccionActual = id;


    const seccionesConvenios = [

        "ubicacion",

        "convenios",

        "detalle-convenio",

        "detalle-prepa",

        "beneficios-tipos",

        "programas"

    ];


    $$(".menu-item").forEach(boton => {

        const nombre = boton.dataset.seccion;

        const activo = nombre === id ||

            (
                seccionesConvenios.includes(id) &&

                ["ubicacion", "convenios"].includes(nombre)
            );

        boton.classList.toggle("activo", activo);

    });


    elemento("sidebar")?.classList.remove(

        "abierto",

        "activo",

        "open"

    );


    elemento("btn-menu")?.setAttribute(

        "aria-expanded",

        "false"

    );


    actualizarRuta();


    if (id === "convenios") {

        mostrarConveniosUbicacion();

    }


    if (id === "consulta") {

        mostrarConvenios();

    }


    if (id === "reportes") {

        actualizarIndicadores();

    }


    if (id === "catalogos") {

        mostrarInstituciones();

    }


    if (id === "documentos") {

        mostrarDocumentos();

    }


    if (id === "contacto") {

        mostrarContacto();

    }


    window.scrollTo({

        top: 0,

        behavior: "auto"

    });

}


/* =====================================================
   RUTA DE NAVEGACIÓN
===================================================== */

function actualizarRuta() {

    const nombres = {

        dashboard: "Convenios",

        ubicacion: "Seleccionar ubicación",

        consulta: "Consulta general",

        reportes: "Reportes",

        catalogos: "Instituciones",

        documentos: "Documentos",

        contacto: "Contacto",

        programas: "Programas académicos",

        "beneficios-tipos": "Beneficios"

    };

    let ruta = nombres[seccionActual] || "Convenios";

    if (seccionActual === "ubicacion" &&
        categoriaSeleccionada) {

        ruta = nombreCategoria(categoriaSeleccionada) +

            " / Seleccionar ubicación";

    }


    if (seccionActual === "convenios") {

        ruta = nombreCategoria(categoriaSeleccionada) +

            " / " +

            nombreUbicacion(ubicacionSeleccionada);

    }


    if (

        ["detalle-convenio", "detalle-prepa"]

            .includes(seccionActual) &&

        convenioSeleccionado

    ) {

        ruta = "Convenios / " +

            nombreCategoria(convenioSeleccionado.categoria) +

            " / " +

            nombreUbicacion(convenioSeleccionado.ubicacion) +

            " / " +

            convenioSeleccionado.institucion;

    }

    escribir("titulo-pagina", ruta);

}


/* =====================================================
   SELECCIONAR CATEGORÍA
===================================================== */

function seleccionarCategoria(categoria) {

    categoriaSeleccionada = categoriaClave(categoria);

    ubicacionSeleccionada = "";

    paginaUbicacion = 1;

    escribir(

        "nombre-categoria-seleccionada",

        nombreCategoria(categoriaSeleccionada)

    );

    mostrar("categoria-seleccionada", true);

    cambiarSeccion("ubicacion");

}


/* =====================================================
   SELECCIONAR UBICACIÓN
===================================================== */

function seleccionarUbicacion(ubicacion) {

    if (!categoriaSeleccionada) {

        categoriaSeleccionada = "gubernamentales";

    }

    ubicacionSeleccionada = ubicacionClave(ubicacion);

    paginaUbicacion = 1;

    asignarValor("buscar-institucion-ubicacion", "");

    cambiarSeccion("convenios");

}


/* =====================================================
   CARGAR ARCHIVO JSON
===================================================== */

async function cargarConvenios() {

    try {

        const respuesta = await fetch(

            CONFIG.archivoJSON,

            { cache: "no-store" }

        );

        if (!respuesta.ok) {

            throw new Error(

                "No se pudo cargar el JSON: " +

                respuesta.status

            );

        }

        const datos = await respuesta.json();

        datosGenerales = Array.isArray(datos)

            ? {}

            : datos;

        const registros = Array.isArray(datos)

            ? datos

            : datos.convenios;

        if (!Array.isArray(registros)) {

            throw new Error(

                "El JSON no contiene una lista de convenios."

            );

        }


        convenios = registros

            .filter(item =>

                item.publicado !== false &&

                item.activo !== false &&

                normalizar(

                    item.visibilidad || "publico"

                ) === "publico" &&

                (

                    CONFIG.mostrarDemostraciones ||

                    !item.demostracion

                )

            )

            .map(normalizarConvenio);


        if (CONFIG.mostrarDemostraciones) {

            agregarEjemplosDemostrativos();

        }

        datosCargados = true;

        actualizarIndicadores();

        mostrarInstituciones();

        mostrarDocumentos();

        mostrarConvenios();

        if (seccionActual === "convenios") {

            mostrarConveniosUbicacion();

        }

        mostrar("mensaje-sistema", false);

    } catch (error) {

        console.error("Error al cargar convenios:", error);

        mostrarMensaje(

            "No fue posible cargar convenios.json. " +

            "Revisa la carpeta data y el formato del archivo.",

            "error"

        );

    }

}


/* =====================================================
   NORMALIZAR CONVENIO
===================================================== */

function normalizarConvenio(item, indice = 0) {

    const domicilio = item.domicilio || {};

    const ubicacion = ubicacionClave(

        item.alcaldia ||

        item.ubicacion ||

        domicilio.alcaldia ||

        item.entidad ||

        domicilio.estado ||

        "otros"

    );

    return {

        ...item,

        id: String(item.id || `CONVENIO-${indice + 1}`),

        institucion:

            item.institucion ||

            item.nombre ||

            "Institución sin nombre",

        siglas: item.siglas || "",

        titulo:

            item.titulo ||

            item.tipo ||

            "Convenio institucional",

        categoria: categoriaClave(item.categoria),

        ubicacion,

        domicilio,

        contacto: item.contacto || {},

        descripcion: item.descripcion || "",

        fechaDocumento: item.fechaDocumento || "",

        fechaFirma: item.fechaFirma || "",

        fechaInicio: item.fechaInicio || "",

        fechaFin:

            item.fechaFin ||

            item.fechaVencimiento ||

            "",

        vigenciaIndefinida:

            item.vigenciaIndefinida === true,

        demostracion:

            item.demostracion === true,

        beneficios: lista(item.beneficios),

        requisitos: lista(item.requisitos),

        renovacion: lista(item.renovacion),

        beneficiarios: lista(

            item.beneficiarios ||

            item.poblacionBeneficiaria

        ),

        documentos: lista(item.documentos),

        apartados: lista(item.apartados)

    };

}


/* =====================================================
   GENERACIÓN DE EJEMPLOS EN TODAS LAS UBICACIONES
===================================================== */

function agregarEjemplosDemostrativos() {

    const ubicaciones = Object.keys(UBICACIONES)

        .filter(item => item !== "todos");

    Object.entries(CATEGORIAS)

        .forEach(([categoria, informacion]) => {

            ubicaciones.forEach(ubicacion => {

                const existentes = convenios.filter(item =>

                    item.demostracion &&

                    item.categoria === categoria &&

                    item.ubicacion === ubicacion

                ).length;


                for (

                    let i = existentes;

                    i < CONFIG.ejemplosPorUbicacion;

                    i++

                ) {

                    const ejemplo = crearEjemplo(

                        categoria,

                        informacion,

                        ubicacion,

                        i

                    );

                    if (!convenios.some(

                        item => item.id === ejemplo.id

                    )) {

                        convenios.push(ejemplo);

                    }

                }

            });

        });

}


/* =====================================================
   CREAR CONVENIO DEMOSTRATIVO
===================================================== */

function crearEjemplo(

    categoria,

    informacion,

    ubicacion,

    indice

) {

    const letra = ["A", "B", "C", "D"][indice % 4];

    const hoy = fechaHoy();

    const fechaFirma = sumarDias(hoy, -180);

    const fechaFin = [

        sumarDias(hoy, 180),

        sumarDias(hoy, 15),

        sumarDias(hoy, -15),

        ""

    ][indice % 4];

    const nombreLugar = nombreUbicacion(ubicacion);

    return normalizarConvenio({

        id:

            `DEMO-${categoria}-${ubicacion}-${letra}`,

        institucion:

            `${informacion.ejemplo} ${letra} - ${nombreLugar}`,

        siglas: "",

        titulo:

            `Convenio de ${informacion.nombre}`,

        categoria,

        alcaldia: ubicacion,

        publicado: true,

        activo: true,

        visibilidad: "publico",

        demostracion: true,

        descripcion:

            "Registro ficticio creado para presentar " +

            "las funciones del sistema.",

        fechaDocumento: fechaFirma,

        fechaFirma,

        fechaInicio: fechaFirma,

        fechaFin,

        vigenciaIndefinida: indice % 4 === 3,

        domicilio: {

            calle: "Domicilio demostrativo",

            colonia: "Colonia de ejemplo",

            alcaldia: nombreLugar,

            ciudad:

                ubicacion === "estado-de-mexico"

                    ? "Estado de México"

                    : ubicacion === "otros"

                        ? ""

                        : "Ciudad de México"

        },

        contacto: {

            nombre: "Responsable de ejemplo",

            cargo: "Enlace institucional",

            correo: "contacto@example.com",

            telefono: ""

        },

        beneficios: [

            {

                porcentaje: "25%",

                titulo: "Beneficio demostrativo",

                descripcion:

                    "Ejemplo de beneficio institucional."

            }

        ],

        requisitos: [

            "Presentar identificación institucional.",

            "Cumplir con los requisitos establecidos."

        ],

        renovacion: [

            "Cumplir con las condiciones del convenio."

        ],

        beneficiarios: [

            "Comunidad institucional",

            "Colaboradores"

        ],

        observaciones:

            "Este convenio es ficticio y será eliminado " +

            "al finalizar la presentación.",

        documentos: []

    });

}


/* =====================================================
   FUNCIONES DE FECHAS
===================================================== */

function convertirFecha(fecha) {

    if (!fecha) return null;

    const texto = String(fecha).trim();

    let partes;

    let anio;

    let mes;

    let dia;


    if (/^\d{4}-\d{2}-\d{2}$/.test(texto)) {

        partes = texto.split("-").map(Number);

        [anio, mes, dia] = partes;

    } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) {

        partes = texto.split("/").map(Number);

        [dia, mes, anio] = partes;

    } else {

        return null;

    }

    const resultado = new Date(anio, mes - 1, dia);

    if (

        resultado.getFullYear() !== anio ||

        resultado.getMonth() !== mes - 1 ||

        resultado.getDate() !== dia

    ) {

        return null;

    }

    resultado.setHours(0, 0, 0, 0);

    return resultado;

}


function fechaHoy() {

    const hoy = new Date();

    hoy.setHours(0, 0, 0, 0);

    return hoy;

}


function sumarDias(fecha, cantidad) {

    const resultado = new Date(fecha);

    resultado.setDate(

        resultado.getDate() + cantidad

    );

    return [

        resultado.getFullYear(),

        String(resultado.getMonth() + 1).padStart(2, "0"),

        String(resultado.getDate()).padStart(2, "0")

    ].join("-");

}


function diferenciaDias(final, inicial) {

    const a = Date.UTC(

        final.getFullYear(),

        final.getMonth(),

        final.getDate()

    );

    const b = Date.UTC(

        inicial.getFullYear(),

        inicial.getMonth(),

        inicial.getDate()

    );

    return Math.round((a - b) / 86400000);

}


function formatearFecha(fecha, defecto = "Sin confirmar") {

    const resultado = convertirFecha(fecha);

    if (!resultado) return defecto;

    const meses = [

        "ene", "feb", "mar", "abr",

        "may", "jun", "jul", "ago",

        "sep", "oct", "nov", "dic"

    ];

    return (

        String(resultado.getDate()).padStart(2, "0") +

        "/" +

        meses[resultado.getMonth()] +

        "/" +

        resultado.getFullYear()

    );

}


/* =====================================================
   DETECTOR AUTOMÁTICO DE VIGENCIA
===================================================== */

function obtenerEstado(convenio) {

    const hoy = fechaHoy();

    const inicio = convertirFecha(convenio.fechaInicio);

    const fin = convertirFecha(convenio.fechaFin);

    const estadoRegistrado = clave(convenio.estatus);


    if (fin && fin < hoy) {

        return "vencido";

    }


    if (inicio && inicio > hoy) {

        return "pendiente";

    }


    if ([

        "pendiente",

        "pendiente-de-firma",

        "en-tramite"

    ].includes(estadoRegistrado)) {

        return "pendiente";

    }


    if (convenio.vigenciaIndefinida && !fin) {

        return "indefinido";

    }


    if (!fin) {

        return "sin-vigencia";

    }


    const dias = diferenciaDias(fin, hoy);


    if (dias <= CONFIG.diasPorVencer) {

        return "por-vencer";

    }

    return "vigente";

}


function generarEstado(convenio) {

    const estado = obtenerEstado(convenio);

    const datos = ESTADOS[estado];

    return `

        <span class="estado estado-listado ${estado}">

            <i class="fa-solid ${datos.icono}"></i>

            ${datos.nombre}

        </span>

    `;

}


function fechaVencimiento(convenio) {

    if (

        convenio.vigenciaIndefinida &&

        !convenio.fechaFin

    ) {

        return "Indefinida";

    }

    return formatearFecha(convenio.fechaFin);

}


/* =====================================================
   LISTADO POR CATEGORÍA Y UBICACIÓN
===================================================== */

function obtenerConveniosUbicacion() {

    const busqueda = normalizar(

        valor("buscar-institucion-ubicacion")

    );

    return convenios.filter(item => {

        const categoriaCorrecta =

            item.categoria === categoriaSeleccionada;

        const ubicacionCorrecta =

            ubicacionSeleccionada === "todos" ||

            item.ubicacion === ubicacionSeleccionada;

        const coincide = normalizar(

            item.institucion + " " + item.siglas

        ).includes(busqueda);

        return categoriaCorrecta &&

            ubicacionCorrecta &&

            coincide;

    });

}


function mostrarConveniosUbicacion() {

    const categoria = CATEGORIAS[categoriaSeleccionada];

    escribir(

        "titulo-categoria",

        nombreCategoria(categoriaSeleccionada)

    );

    escribir(

        "descripcion-categoria",

        "Consulta de convenios institucionales"

    );

    escribir(

        "ubicacion-actual",

        nombreUbicacion(ubicacionSeleccionada)

    );

    const icono = elemento("icono-categoria-listado");

    if (icono) {

        icono.className =

            "fa-solid " +

            (categoria?.icono || "fa-handshake");

    }

    const resultados = obtenerConveniosUbicacion();

    const total = resultados.length;

    const totalPaginas = Math.max(

        1,

        Math.ceil(total / CONFIG.registrosPorPagina)

    );

    paginaUbicacion = Math.max(

        1,

        Math.min(paginaUbicacion, totalPaginas)

    );

    const inicio =

        (paginaUbicacion - 1) *

        CONFIG.registrosPorPagina;

    const visibles = resultados.slice(

        inicio,

        inicio + CONFIG.registrosPorPagina

    );

    escribir("total-instituciones", total);

    mostrar(

        "aviso-demostracion",

        resultados.some(item => item.demostracion)

    );

    contenidoHTML(

        "tabla-convenios-ubicacion",

        visibles.map(generarFilaUbicacion).join("")

    );

    mostrar("sin-convenios-ubicacion", total === 0);

    mostrar("paginacion-ubicacion", total > 0);

    escribir(

        "contador-ubicacion",

        total

            ? `Mostrando ${inicio + 1} a ${inicio + visibles.length} de ${total} registros`

            : "Sin registros disponibles"

    );

    actualizarPaginacionUbicacion(totalPaginas);

}


function generarFilaUbicacion(convenio) {

    const icono = CATEGORIAS[convenio.categoria]?.icono

        || "fa-building";

    return `

        <tr class="fila-institucion">

            <td>

                <div class="institucion-listado">

                    <i class="fa-solid ${icono} icono-institucion"></i>

                    <div class="institucion-identidad-listado">

                        <strong class="nombre-institucion">

                            ${escapar(convenio.institucion)}

                        </strong>

                        ${convenio.demostracion

                            ? `<small class="etiqueta-demostracion">

                                Ejemplo demostrativo

                               </small>`

                            : ""}

                    </div>

                </div>

            </td>

            <td>

                <div class="fecha-tabla">

                    <i class="fa-regular fa-calendar-days"></i>

                    ${escapar(formatearFecha(convenio.fechaFirma))}

                </div>

            </td>

            <td>

                <div class="fecha-tabla">

                    <i class="fa-regular fa-calendar-days"></i>

                    ${escapar(fechaVencimiento(convenio))}

                </div>

            </td>

            <td class="columna-estatus">

                ${generarEstado(convenio)}

            </td>

            <td class="columna-acciones">

                <button

                    type="button"

                    class="btn-accion btn-consultar"

                    data-consultar="${escapar(convenio.id)}"

                    title="Consultar convenio"

                    aria-label="Consultar convenio">

                    <i class="fa-regular fa-eye"></i>

                </button>

            </td>

        </tr>

    `;

}


/* =====================================================
   PAGINACIÓN
===================================================== */

function configurarPaginacion() {

    escuchar("ubicacion-primera-pagina", "click", () => {

        paginaUbicacion = 1;

        mostrarConveniosUbicacion();

    });


    escuchar("ubicacion-pagina-anterior", "click", () => {

        paginaUbicacion--;

        mostrarConveniosUbicacion();

    });


    escuchar("ubicacion-pagina-siguiente", "click", () => {

        paginaUbicacion++;

        mostrarConveniosUbicacion();

    });


    escuchar("ubicacion-ultima-pagina", "click", () => {

        paginaUbicacion = Math.max(

            1,

            Math.ceil(

                obtenerConveniosUbicacion().length /

                CONFIG.registrosPorPagina

            )

        );

        mostrarConveniosUbicacion();

    });


    escuchar("pagina-anterior", "click", () => {

        paginaActual--;

        mostrarConvenios();

    });


    escuchar("pagina-siguiente", "click", () => {

        paginaActual++;

        mostrarConvenios();

    });

}


function actualizarPaginacionUbicacion(totalPaginas) {

    const contenedor =

        elemento("ubicacion-numeros-pagina") ||

        $("#paginacion-ubicacion .numeros-paginacion");

    if (contenedor) {

        let html = "";

        const inicio = Math.max(1, paginaUbicacion - 2);

        const final = Math.min(totalPaginas, inicio + 4);

        for (let i = inicio; i <= final; i++) {

            html += `

                <button

                    type="button"

                    class="btn-pagina ${i === paginaUbicacion ? "activo" : ""}"

                    data-pagina-ubicacion="${i}">

                    ${i}

                </button>

            `;

        }

        contenedor.innerHTML = html;

    }

    escribir(

        "ubicacion-info-pagina",

        `Página ${paginaUbicacion} de ${totalPaginas}`

    );

    deshabilitar(

        "ubicacion-primera-pagina",

        paginaUbicacion <= 1

    );

    deshabilitar(

        "ubicacion-pagina-anterior",

        paginaUbicacion <= 1

    );

    deshabilitar(

        "ubicacion-pagina-siguiente",

        paginaUbicacion >= totalPaginas

    );

    deshabilitar(

        "ubicacion-ultima-pagina",

        paginaUbicacion >= totalPaginas

    );

}


/* =====================================================
   BUSCADORES Y FILTROS
===================================================== */

function configurarFiltros() {

    escuchar(

        "buscar-institucion-ubicacion",

        "input",

        () => {

            paginaUbicacion = 1;

            mostrarConveniosUbicacion();

        }

    );


    escuchar("buscar-convenio", "input", () => {

        paginaActual = 1;

        mostrarConvenios();

    });


    [

        "filtro-categoria",

        "filtro-estado",

        "filtro-ubicacion"

    ].forEach(id => {

        escuchar(id, "change", () => {

            paginaActual = 1;

            mostrarConvenios();

        });

    });


    escuchar("limpiar-filtros", "click", () => {

        asignarValor("buscar-convenio", "");

        asignarValor("filtro-categoria", "todos");

        asignarValor("filtro-estado", "todos");

        asignarValor("filtro-ubicacion", "todos");

        paginaActual = 1;

        mostrarConvenios();

    });


    escuchar(

        "buscar-documento",

        "input",

        mostrarDocumentos

    );

}


function cargarFiltroUbicaciones() {

    contenidoHTML(

        "filtro-ubicacion",

        Object.entries(UBICACIONES)

            .sort(([a], [b]) =>

                a === "todos" ? -1 :

                b === "todos" ? 1 : 0

            )

            .map(([id, nombre]) => `

                <option value="${id}">

                    ${escapar(nombre)}

                </option>

            `).join("")

    );

}


function obtenerConveniosFiltrados() {

    const busqueda = normalizar(

        valor("buscar-convenio")

    );

    const categoria = valor("filtro-categoria", "todos");

    const estado = valor("filtro-estado", "todos");

    const ubicacion = valor("filtro-ubicacion", "todos");

    return convenios.filter(item => {

        const texto = normalizar(

            item.institucion + " " +

            item.siglas + " " +

            item.descripcion + " " +

            nombreCategoria(item.categoria)

        );

        return texto.includes(busqueda) &&

            (

                !categoria ||

                categoria === "todos" ||

                item.categoria === categoriaClave(categoria)

            ) &&

            (

                !estado ||

                estado === "todos" ||

                obtenerEstado(item) === estado

            ) &&

            (

                !ubicacion ||

                ubicacion === "todos" ||

                item.ubicacion === ubicacionClave(ubicacion)

            );

    });

}


/* =====================================================
   CONSULTA GENERAL
===================================================== */

function mostrarConvenios() {

    const resultados = obtenerConveniosFiltrados();

    const total = resultados.length;

    const cantidad = vistaActual === "tarjetas"

        ? 9

        : CONFIG.registrosPorPagina;

    const totalPaginas = Math.max(

        1,

        Math.ceil(total / cantidad)

    );

    paginaActual = Math.max(

        1,

        Math.min(paginaActual, totalPaginas)

    );

    const inicio = (paginaActual - 1) * cantidad;

    const visibles = resultados.slice(

        inicio,

        inicio + cantidad

    );

    escribir(

        "contador-resultados",

        `${total} convenios encontrados`

    );

    contenidoHTML(

        "tabla-convenios",

        visibles.length

            ? visibles.map(generarFilaGeneral).join("")

            : `<tr><td colspan="6" class="cargando">

                No se encontraron convenios.

               </td></tr>`

    );

    contenidoHTML(

        "convenios-grid",

        visibles.map(generarTarjeta).join("")

    );

    escribir(

        "info-pagina",

        `Página ${paginaActual} de ${totalPaginas}`

    );

    deshabilitar("pagina-anterior", paginaActual <= 1);

    deshabilitar(

        "pagina-siguiente",

        paginaActual >= totalPaginas

    );

}


function generarFilaGeneral(convenio) {

    return `

        <tr>

            <td>

                <strong>${escapar(convenio.institucion)}</strong>

                ${convenio.demostracion

                    ? `<div class="etiqueta-demostracion">

                        Ejemplo demostrativo

                       </div>`

                    : ""}

            </td>

            <td>${escapar(nombreCategoria(convenio.categoria))}</td>

            <td>${escapar(formatearFecha(convenio.fechaInicio))}</td>

            <td>${escapar(fechaVencimiento(convenio))}</td>

            <td>${generarEstado(convenio)}</td>

            <td>

                <button

                    type="button"

                    class="btn-accion"

                    data-consultar="${escapar(convenio.id)}"

                    aria-label="Consultar convenio">

                    <i class="fa-regular fa-eye"></i>

                </button>

            </td>

        </tr>

    `;

}


function aplicarVista(vista) {

    vistaActual = vista === "tarjetas"

        ? "tarjetas"

        : "tabla";

    mostrar("vista-tarjetas", vistaActual === "tarjetas");

    mostrar("vista-tabla", vistaActual === "tabla");

    $$(".btn-vista").forEach(boton => {

        boton.classList.toggle(

            "activo",

            boton.dataset.vista === vistaActual

        );

    });

    paginaActual = 1;

    mostrarConvenios();

}


/* =====================================================
   TARJETAS DE CONVENIOS
===================================================== */

function generarTarjeta(convenio) {

    const logo = rutaSegura(convenio.logo);

    return `

        <article class="convenio-card">

            <div class="convenio-card-header">

                <div class="convenio-logo">

                    ${logo

                        ? `<img class="imagen-institucion"

                            src="${escapar(logo)}"

                            alt="Logo institucional">`

                        : `<span class="logo-alternativo">

                            <i class="fa-solid fa-building"></i>

                           </span>`}

                </div>

                <div class="convenio-identidad">

                    <h3 class="nombre-institucion">

                        ${escapar(convenio.institucion)}

                    </h3>

                    <span class="categoria-convenio">

                        ${escapar(nombreCategoria(convenio.categoria))}

                    </span>

                    ${convenio.demostracion

                        ? `<div class="etiqueta-demostracion">

                            Ejemplo demostrativo

                           </div>`

                        : ""}

                </div>

            </div>

            <div class="convenio-card-body">

                <p class="convenio-descripcion">

                    ${escapar(convenio.descripcion)}

                </p>

                ${generarEstado(convenio)}

            </div>

            <div class="convenio-fechas">

                <div>

                    <small>Fecha de inicio</small>

                    <strong>

                        ${escapar(formatearFecha(convenio.fechaInicio))}

                    </strong>

                </div>

                <div>

                    <small>Vencimiento</small>

                    <strong>

                        ${escapar(fechaVencimiento(convenio))}

                    </strong>

                </div>

            </div>

            <div class="convenio-card-footer">

                <button

                    type="button"

                    class="btn btn-primario"

                    data-consultar="${escapar(convenio.id)}">

                    <i class="fa-regular fa-eye"></i>

                    Consultar

                </button>

            </div>

        </article>

    `;

}


/* =====================================================
   ABRIR DETALLE DE CONVENIO
   FUNCIÓN PRINCIPAL CORREGIDA
===================================================== */

function abrirDetalle(id) {

    const convenio = convenios.find(

        item => String(item.id) === String(id)

    );

    if (!convenio) {

        mostrarMensaje(

            "No se encontró el convenio seleccionado.",

            "error"

        );

        return;

    }


    if (![

        "detalle-convenio",

        "detalle-prepa"

    ].includes(seccionActual)) {

        seccionAnterior = seccionActual;

    }


    convenioSeleccionado = convenio;


    if (convenio.categoria === "prepas-semillero") {

        abrirDetallePrepa(convenio);

    } else {

        abrirDetalleGeneral(convenio);

    }

}


function regresarDetalle() {

    const destino = seccionAnterior || "convenios";

    convenioSeleccionado = null;

    cambiarSeccion(destino);

}


/* =====================================================
   FICHA GENERAL DE CONVENIOS
===================================================== */

function abrirDetalleGeneral(convenio) {

    escribir(

        "ficha-titulo",

        nombreCategoria(convenio.categoria)

    );

    escribir("ficha-subtitulo", "Detalle del convenio");

    escribir("ficha-nombre", convenio.institucion);

    escribir("ficha-siglas", textoDisponible(convenio.siglas));

    escribir("ficha-tipo", convenio.titulo);

    escribir("ficha-tipo-convenio", convenio.titulo);

    escribir(

        "ficha-fecha-documento",

        formatearFecha(convenio.fechaDocumento)

    );

    escribir(

        "ficha-fecha-firma",

        formatearFecha(convenio.fechaFirma)

    );

    escribir(

        "ficha-fecha-inicio",

        formatearFecha(convenio.fechaInicio)

    );

    escribir(

        "ficha-fecha-fin",

        fechaVencimiento(convenio)

    );

    escribir(

        "ficha-domicilio",

        generarDomicilio(convenio)

    );

    escribir(

        "ficha-contacto-nombre",

        textoDisponible(convenio.contacto.nombre)

    );

    escribir(

        "ficha-contacto-cargo",

        textoDisponible(convenio.contacto.cargo)

    );

    escribir(

        "ficha-contacto-correo",

        textoDisponible(convenio.contacto.correo)

    );

    escribir(

        "ficha-contacto-telefono",

        textoDisponible(convenio.contacto.telefono)

    );

    escribir(

        "ficha-contacto-extension",

        textoDisponible(convenio.contacto.extension)

    );

    escribir(

        "ficha-observaciones",

        convenio.observaciones || "Sin observaciones."

    );

    escribir(

        "ficha-actualizacion",

        convenio.actualizacion ||

        datosGenerales.ultimaActualizacion ||

        "Sin fecha registrada"

    );

    const icono = elemento("ficha-icono-categoria");

    if (icono) {

        icono.className =

            "fa-solid " +

            (

                CATEGORIAS[convenio.categoria]?.icono ||

                "fa-handshake"

            );

    }

    mostrar(

        "ficha-aviso-demostracion",

        convenio.demostracion

    );

    mostrarBeneficiosFicha(convenio.beneficios);

    mostrarListaFicha(

        "ficha-requisitos",

        convenio.requisitos

    );

    mostrarListaFicha(

        "ficha-renovacion",

        convenio.renovacion

    );

    mostrarBeneficiariosFicha(convenio.beneficiarios);

    mostrarDocumentosFicha(convenio);

    mostrarApartadosFicha(convenio);

    deshabilitar(

        "ficha-ver-pdf",

        !convenio.documentos.length

    );

    cambiarSeccion("detalle-convenio");

    actualizarVigenciaDetalle();

}


/* =====================================================
   ESTATUS EN LA FICHA
===================================================== */

function actualizarVigenciaDetalle() {

    if (!convenioSeleccionado) return;

    const estado = obtenerEstado(convenioSeleccionado);

    if (seccionActual === "detalle-prepa") {

        const contenedor = $(

            "#detalle-prepa .prepa-estados"

        );

        if (contenedor) {

            contenedor.innerHTML =

                generarEstadosPrepa(estado);

        }

    }

    if (seccionActual === "detalle-convenio") {

        const contenedor = $(

            "#detalle-convenio .ficha-estados"

        );

        if (contenedor) {

            contenedor.innerHTML = Object.entries(ESTADOS)

                .map(([id, datos]) => `

                    <span class="ficha-estado ${id}

                        ${estado === id ? "activo" : ""}">

                        <i class="fa-solid

                            ${estado === id

                                ? datos.icono

                                : "fa-circle"}">

                        </i>

                        ${datos.nombre}

                    </span>

                `).join("");

        }

        escribir(

            "ficha-estado-actual",

            ESTADOS[estado].nombre

        );

    }

}


/* =====================================================
   DOMICILIOS
===================================================== */

function generarDomicilio(convenio) {

    const domicilio = convenio.domicilio;

    if (typeof domicilio === "string") {

        return domicilio || "No registrado";

    }

    return [

        [

            domicilio?.calle,

            domicilio?.numero

        ].filter(Boolean).join(" No. "),

        domicilio?.colonia

            ? "Col. " + domicilio.colonia

            : "",

        domicilio?.alcaldia,

        domicilio?.codigoPostal

            ? "C.P. " + domicilio.codigoPostal

            : "",

        domicilio?.ciudad,

        domicilio?.estado

    ].filter(Boolean).join(", ") ||

        nombreUbicacion(convenio.ubicacion);

}


/* =====================================================
   BENEFICIOS Y REQUISITOS
===================================================== */

function mostrarBeneficiosFicha(beneficios) {

    contenidoHTML(

        "ficha-beneficios",

        beneficios.length

            ? beneficios.map(item => {

                if (typeof item === "string") {

                    return `<li>${escapar(item)}</li>`;

                }

                return `

                    <li>

                        <span class="ficha-beneficio-porcentaje">

                            ${escapar(item.porcentaje || "—")}

                        </span>

                        <div>

                            <strong>

                                ${escapar(item.titulo || "Beneficio")}

                            </strong>

                            <p>

                                ${escapar(item.descripcion || "")}

                            </p>

                        </div>

                    </li>

                `;

            }).join("")

            : "<li>Sin beneficios registrados.</li>"

    );

}


function mostrarListaFicha(id, registros) {

    contenidoHTML(

        id,

        registros.length

            ? registros.map(item => `

                <li>

                    ${escapar(

                        typeof item === "string"

                            ? item

                            : item.descripcion || item.nombre || ""

                    )}

                </li>

            `).join("")

            : "<li>Sin información registrada.</li>"

    );

}


function mostrarBeneficiariosFicha(beneficiarios) {

    contenidoHTML(

        "ficha-beneficiarios",

        beneficiarios.length

            ? beneficiarios.map(item => `

                <div class="ficha-beneficiario">

                    <i class="fa-solid fa-users"></i>

                    <span>

                        ${escapar(

                            typeof item === "string"

                                ? item

                                : item.nombre || ""

                        )}

                    </span>

                </div>

            `).join("")

            : "<p>Sin beneficiarios registrados.</p>"

    );

}


/* =====================================================
   APARTADOS ADICIONALES
===================================================== */

function mostrarApartadosFicha(convenio) {

    mostrar(

        "ficha-apartados-adicionales",

        convenio.apartados.length > 0

    );

    contenidoHTML(

        "ficha-apartados-adicionales",

        convenio.apartados.map(item => `

            <article class="ficha-panel

                ${item.anchoCompleto ? "ancho-completo" : ""}">

                <div class="ficha-panel-titulo">

                    <i class="fa-solid fa-file-lines"></i>

                    <h3>${escapar(item.titulo)}</h3>

                </div>

                <div class="ficha-panel-contenido">

                    ${item.tipo === "lista"

                        ? `<ul class="ficha-lista">

                            ${lista(item.elementos).map(texto =>

                                `<li>${escapar(texto)}</li>`

                            ).join("")}

                           </ul>`

                        : `<p>${escapar(item.contenido || "")}</p>`}

                </div>

            </article>

        `).join("")

    );

}


/* =====================================================
   DOCUMENTOS EN LA FICHA
===================================================== */

function mostrarDocumentosFicha(convenio) {

    contenidoHTML(

        "ficha-documentos",

        convenio.documentos.length

            ? convenio.documentos.map((documento, i) => `

                <div class="ficha-documento">

                    <span>

                        <i class="fa-solid fa-file-pdf"></i>

                        ${escapar(documento.nombre || "Convenio PDF")}

                    </span>

                    <button

                        type="button"

                        class="btn btn-secundario"

                        data-pdf="${escapar(convenio.id)}"

                        data-documento="${i}">

                        Visualizar PDF

                    </button>

                </div>

            `).join("")

            : "<p>No hay documentos disponibles.</p>"

    );

}


/* =====================================================
   DISEÑO EXCLUSIVO DE PREPAS SEMILLERO
===================================================== */

function generarDatosPrepa(convenio) {

    const datos = convenio.prepa || {};

    if (!convenio.demostracion) {

        return {

            director:

                datos.director ||

                convenio.director ||

                {},

            orientador:

                datos.orientador ||

                convenio.orientador ||

                {},

            platicas: lista(

                datos.platicas ||

                convenio.platicas

            ),

            actividades:

                datos.actividades ||

                convenio.actividades ||

                {},

            alumnos: []

        };

    }

    return {

        director: {

            nombre: "Mtro. Carlos Mendoza (Ejemplo)",

            correo: "director@example.com",

            telefono: "No registrado"

        },

        orientador: {

            nombre: "Lic. Ana García (Ejemplo)",

            correo: "orientacion@example.com",

            telefono: "No registrado"

        },

        platicas: [

            "Oferta educativa UMP – 10/mar/2026",

            "Orientación vocacional – 24/abr/2026",

            "Inteligencia Artificial en la educación – 20/may/2026"

        ],

        actividades: {

            entregaPlaca: true,

            entregaCarpeta: true,

            visitaUMP: true,

            futbolInterprepas: true

        },

        alumnos: [

            {

                nombre: "Alumno demostrativo 01",

                programa: "Licenciatura en Administración",

                periodo: "2026-1"

            },

            {

                nombre: "Alumno demostrativo 02",

                programa: "Ingeniería en Sistemas Computacionales",

                periodo: "2026-1"

            },

            {

                nombre: "Alumno demostrativo 03",

                programa: "Licenciatura en Psicología",

                periodo: "2026-2"

            },

            {

                nombre: "Alumno demostrativo 04",

                programa: "Ingeniería Industrial",

                periodo: "2026-2"

            }

        ]

    };

}


/* =====================================================
   ABRIR FICHA ESPECIAL DE PREPARATORIA
===================================================== */

function abrirDetallePrepa(convenio) {

    const datos = generarDatosPrepa(convenio);

    let seccion = elemento("detalle-prepa") ||

        $(".seccion-detalle-prepa");


    if (!seccion) {

        seccion = document.createElement("section");

        const principal = $(".contenido-principal");

        if (!principal) return;

        principal.appendChild(seccion);

    }

    seccion.id = "detalle-prepa";

    seccion.classList.add(

        "seccion",

        "seccion-detalle-prepa"

    );

    seccion.innerHTML = `

        <div class="prepa-encabezado">

            <div class="prepa-identidad">

                <div class="prepa-icono-principal">

                    <i class="fa-solid fa-school"></i>

                </div>

                <span class="prepa-linea-dorada"></span>

                <div>

                    <h2>Prepas semillero</h2>

                    <p>Detalle de la preparatoria</p>

                </div>

            </div>

            <div class="prepa-acciones">

                <button

                    type="button"

                    class="btn btn-secundario"

                    id="prepa-regresar">

                    <i class="fa-solid fa-arrow-left"></i>

                    Regresar

                </button>

                <button

                    type="button"

                    class="btn btn-primario"

                    data-pdf="${escapar(convenio.id)}"

                    ${convenio.documentos.length ? "" : "disabled"}>

                    <i class="fa-solid fa-file-pdf"></i>

                    Visualizar PDF

                </button>

            </div>

        </div>


        ${convenio.demostracion ? `

            <div class="aviso-demostracion prepa-aviso">

                <i class="fa-solid fa-circle-info"></i>

                <div>

                    <strong>Convenio demostrativo</strong>

                    <p>Información ficticia para fines de presentación.</p>

                </div>

            </div>

        ` : ""}


        <!-- DATOS DE LA PREPARATORIA -->

        <article class="prepa-panel prepa-panel-completo">

            <div class="prepa-panel-titulo">

                <i class="fa-regular fa-file-lines"></i>

                <h3>Datos de la prepa</h3>

            </div>

            <div class="prepa-panel-contenido">

                <div class="prepa-datos-generales">

                    <div class="prepa-campo prepa-campo-nombre">

                        <span class="prepa-etiqueta">

                            Nombre de la preparatoria:

                        </span>

                        <div class="prepa-valor prepa-nombre">

                            ${escapar(convenio.institucion)}

                        </div>

                    </div>

                    <div class="prepa-campo prepa-campo-estatus">

                        <span class="prepa-etiqueta">

                            Estatus:

                        </span>

                        <div class="prepa-estados">

                            ${generarEstadosPrepa(obtenerEstado(convenio))}

                        </div>

                    </div>

                    <div class="prepa-campo">

                        <span class="prepa-etiqueta">

                            Fecha de firma del convenio:

                        </span>

                        <div class="prepa-valor prepa-fecha">

                            <i class="fa-regular fa-calendar-days"></i>

                            ${escapar(formatearFecha(convenio.fechaFirma))}

                        </div>

                    </div>

                </div>

            </div>

        </article>


        <!-- DOS COLUMNAS -->

        <div class="prepa-grid">


            <!-- COLUMNA IZQUIERDA -->

            <div class="prepa-columna">

                <article class="prepa-panel">

                    <div class="prepa-panel-titulo">

                        <i class="fa-solid fa-location-dot"></i>

                        <h3>Domicilio</h3>

                    </div>

                    <div class="prepa-panel-contenido">

                        <div class="prepa-domicilio">

                            <i class="fa-solid fa-location-dot"></i>

                            <p>${escapar(generarDomicilio(convenio))}</p>

                        </div>

                    </div>

                </article>


                ${generarContactoPrepa(

                    "Orientador",

                    "fa-solid fa-users",

                    datos.orientador

                )}


                <article class="prepa-panel">

                    <div class="prepa-panel-titulo">

                        <i class="fa-solid fa-chalkboard"></i>

                        <h3>Pláticas realizadas</h3>

                    </div>

                    <div class="prepa-panel-contenido">

                        <div class="prepa-platicas-contenedor">

                            <ul class="prepa-platicas-lista">

                                ${generarPlaticasPrepa(datos.platicas)}

                            </ul>

                        </div>

                    </div>

                </article>

            </div>


            <!-- COLUMNA DERECHA -->

            <div class="prepa-columna">


                ${generarContactoPrepa(

                    "Director de la prepa",

                    "fa-regular fa-user",

                    datos.director

                )}


                <article class="prepa-panel">

                    <div class="prepa-panel-titulo">

                        <i class="fa-regular fa-calendar-days"></i>

                        <h3>Actividades realizadas</h3>

                    </div>

                    <div class="prepa-panel-contenido">

                        <div class="prepa-actividades">

                            ${generarActividadPrepa(

                                "Entrega de placa",

                                "fa-solid fa-award",

                                datos.actividades.entregaPlaca

                            )}

                            ${generarActividadPrepa(

                                "Entrega de carpeta",

                                "fa-regular fa-folder",

                                datos.actividades.entregaCarpeta

                            )}

                            ${generarActividadPrepa(

                                "Visita a la UMP",

                                "fa-solid fa-users",

                                datos.actividades.visitaUMP

                            )}

                            ${generarActividadPrepa(

                                "Participación en futbol interprepas",

                                "fa-regular fa-futbol",

                                datos.actividades.futbolInterprepas

                            )}

                        </div>

                    </div>

                </article>

            </div>

        </div>


        <!-- TABLA DE ALUMNOS INSCRITOS -->

        <article class="prepa-panel prepa-panel-alumnos">

            <div class="prepa-alumnos-encabezado">

                <div class="prepa-panel-titulo">

                    <i class="fa-solid fa-users"></i>

                    <h3>Alumnos inscritos en UMP de esta prepa</h3>

                </div>

                <div class="prepa-total-inscritos">

                    <span>Total inscritos:</span>

                    <strong>

                        ${convenio.demostracion && !convenio.registroLocal

                            ? datos.alumnos.length

                            : escapar(convenio.totalInscritos ?? "—")}

                    </strong>

                </div>

            </div>

            <div class="prepa-panel-contenido">

                <div class="prepa-tabla-contenedor">

                    <table class="prepa-tabla-alumnos">

                        <thead>

                            <tr>

                                <th>Nombre del alumno</th>

                                <th>Programa</th>

                                <th>Periodo</th>

                            </tr>

                        </thead>

                        <tbody>

                            ${generarAlumnosPrepa(datos.alumnos)}

                        </tbody>

                    </table>

                </div>

                <p class="prepa-aviso-privacidad">

                    ${convenio.demostracion

                        ? "Los registros de alumnos son ficticios."

                        : "Los datos personales no se muestran en el portal público."}

                </p>

            </div>

        </article>

    `;


    escuchar(

        "prepa-regresar",

        "click",

        regresarDetalle

    );

    cambiarSeccion("detalle-prepa");

}


/* =====================================================
   ESTADOS DE PREPAS SEMILLERO
===================================================== */

function generarEstadosPrepa(estado) {

    const opciones = [

        "vigente",

        "vencido",

        "indefinido"

    ];

    if (!opciones.includes(estado)) {

        opciones.push(estado);

    }

    return opciones.map(id => `

        <span class="prepa-estado ${id}

            ${estado === id ? "activo" : ""}">

            <i class="fa-regular

                ${estado === id

                    ? "fa-circle-check"

                    : "fa-circle"}">

            </i>

            ${ESTADOS[id]?.nombre || id}

        </span>

    `).join("");

}


/* =====================================================
   DIRECTOR Y ORIENTADOR
===================================================== */

function generarContactoPrepa(

    titulo,

    icono,

    contacto = {}

) {

    return `

        <article class="prepa-panel">

            <div class="prepa-panel-titulo">

                <i class="${icono}"></i>

                <h3>${escapar(titulo)}</h3>

            </div>

            <div class="prepa-panel-contenido">

                <div class="prepa-contacto-grid">

                    <div class="prepa-contacto-fila">

                        <span class="prepa-etiqueta">

                            Nombre:

                        </span>

                        <div class="prepa-valor">

                            ${escapar(textoDisponible(contacto.nombre))}

                        </div>

                    </div>

                    <div class="prepa-contacto-fila">

                        <span class="prepa-etiqueta">

                            Correo:

                        </span>

                        <div class="prepa-valor">

                            <i class="fa-regular fa-envelope"></i>

                            <span>

                                ${escapar(textoDisponible(contacto.correo))}

                            </span>

                        </div>

                    </div>

                    <div class="prepa-contacto-fila">

                        <span class="prepa-etiqueta">

                            Teléfono:

                        </span>

                        <div class="prepa-valor">

                            <i class="fa-solid fa-phone"></i>

                            <span>

                                ${escapar(textoDisponible(contacto.telefono))}

                            </span>

                        </div>

                    </div>

                </div>

            </div>

        </article>

    `;

}


/* =====================================================
   PLÁTICAS REALIZADAS
===================================================== */

function generarPlaticasPrepa(platicas) {

    if (!platicas.length) {

        return "<li>Sin pláticas registradas.</li>";

    }

    return platicas.map(item => {

        const texto = typeof item === "string"

            ? item

            : (item.titulo || item.nombre || "Plática") +

                (

                    item.fecha

                        ? " – " + formatearFecha(item.fecha)

                        : ""

                );

        return `<li>${escapar(texto)}</li>`;

    }).join("");

}


/* =====================================================
   ACTIVIDADES REALIZADAS
===================================================== */

function generarActividadPrepa(nombre, icono, realizada) {

    const si = realizada === true;

    const no = realizada === false;

    return `

        <div class="prepa-actividad">

            <i class="prepa-actividad-icono ${icono}"></i>

            <span class="prepa-actividad-nombre">

                ${escapar(nombre)}

            </span>

            <div class="prepa-opciones">

                <span class="prepa-opcion ${si ? "activo" : ""}">

                    <i class="${si

                        ? "fa-solid fa-circle-dot"

                        : "fa-regular fa-circle"}">

                    </i>

                    Sí

                </span>

                <span class="prepa-opcion ${no ? "activo" : ""}">

                    <i class="${no

                        ? "fa-solid fa-circle-dot"

                        : "fa-regular fa-circle"}">

                    </i>

                    No

                </span>

            </div>

        </div>

    `;

}


/* =====================================================
   ALUMNOS INSCRITOS
===================================================== */

function generarAlumnosPrepa(alumnos) {

    if (!alumnos.length) {

        return `

            <tr>

                <td colspan="3">

                    Sin registros públicos disponibles.

                </td>

            </tr>

        `;

    }

    return alumnos.map(alumno => `

        <tr>

            <td>${escapar(alumno.nombre)}</td>

            <td>${escapar(alumno.programa)}</td>

            <td>${escapar(alumno.periodo)}</td>

        </tr>

    `).join("");

}


/* =====================================================
   REPORTES Y ESTADÍSTICAS
===================================================== */

function actualizarIndicadores() {

    const reales = convenios.filter(

        item => !item.demostracion

    );

    escribir("total-convenios", reales.length);

    escribir(

        "total-vigentes",

        reales.filter(item =>

            obtenerEstado(item) === "vigente"

        ).length

    );

    escribir(

        "total-por-vencer",

        reales.filter(item =>

            obtenerEstado(item) === "por-vencer"

        ).length

    );

    escribir(

        "total-vencidos",

        reales.filter(item =>

            obtenerEstado(item) === "vencido"

        ).length

    );

    escribir(

        "total-pendientes",

        reales.filter(item =>

            obtenerEstado(item) === "pendiente"

        ).length

    );

    escribir(

        "total-sin-vigencia",

        reales.filter(item =>

            ["indefinido", "sin-vigencia"]

                .includes(obtenerEstado(item))

        ).length

    );

    Object.entries(CATEGORIAS)

        .forEach(([id, categoria]) => {

            escribir(

                categoria.contador,

                reales.filter(item =>

                    item.categoria === id

                ).length

            );

        });

    escribir(

        "ultima-actualizacion",

        datosGenerales.ultimaActualizacion ||

        "Sin fecha registrada"

    );

}


/* =====================================================
   DIRECTORIO DE INSTITUCIONES
===================================================== */

function mostrarInstituciones() {

    const instituciones = new Map();

    convenios

        .filter(item => !item.demostracion)

        .forEach(item => {

            const nombre = normalizar(item.institucion);

            if (!instituciones.has(nombre)) {

                instituciones.set(nombre, item);

            }

        });

    contenidoHTML(

        "instituciones-grid",

        Array.from(instituciones.values())

            .map(item => {

                const logo = rutaSegura(item.logo);

                return `

                    <article class="institucion-card">

                        <div class="institucion-logo">

                            ${logo

                                ? `<img class="imagen-institucion"

                                    src="${escapar(logo)}"

                                    alt="Logo institucional">`

                                : `<span class="logo-alternativo">

                                    <i class="fa-solid fa-building"></i>

                                   </span>`}

                        </div>

                        <h3 class="nombre-institucion">

                            ${escapar(item.institucion)}

                        </h3>

                        <p>${escapar(item.siglas)}</p>

                        <button

                            type="button"

                            class="btn btn-secundario"

                            data-consultar="${escapar(item.id)}">

                            Consultar institución

                        </button>

                    </article>

                `;

            }).join("")

    );

}


/* =====================================================
   DOCUMENTOS INSTITUCIONALES
===================================================== */

function mostrarDocumentos() {

    const busqueda = normalizar(

        valor("buscar-documento")

    );

    const documentos = [];

    convenios

        .filter(item => !item.demostracion)

        .forEach(convenio => {

            convenio.documentos.forEach((documento, i) => {

                documentos.push({

                    convenio,

                    documento,

                    indice: i

                });

            });

        });

    const resultados = documentos.filter(item =>

        normalizar(

            item.documento.nombre + " " +

            item.convenio.institucion

        ).includes(busqueda)

    );

    escribir("total-documentos", resultados.length);

    contenidoHTML(

        "tabla-documentos",

        resultados.length

            ? resultados.map(item => `

                <tr>

                    <td>

                        <i class="fa-solid fa-file-pdf"></i>

                        ${escapar(item.documento.nombre || "Documento")}

                    </td>

                    <td>

                        ${escapar(item.convenio.institucion)}

                    </td>

                    <td>

                        ${escapar(nombreCategoria(item.convenio.categoria))}

                    </td>

                    <td>

                        ${generarEstado(item.convenio)}

                    </td>

                    <td>

                        <button

                            type="button"

                            class="btn-accion"

                            data-pdf="${escapar(item.convenio.id)}"

                            data-documento="${item.indice}"

                            aria-label="Visualizar PDF">

                            <i class="fa-regular fa-eye"></i>

                        </button>

                    </td>

                </tr>

            `).join("")

            : `<tr><td colspan="5" class="cargando">

                No hay documentos disponibles.

               </td></tr>`

    );

}


/* =====================================================
   CONTACTO INSTITUCIONAL
===================================================== */

function mostrarContacto() {

    contenidoHTML(

        "contacto-institucional",

        `

            <div class="contacto-grid">

                <div class="contacto-item">

                    <i class="fa-solid fa-building"></i>

                    <div>

                        <strong>Vinculación Institucional</strong>

                        <p>Universidad Motolinía del Pedregal</p>

                    </div>

                </div>

                <div class="contacto-item">

                    <i class="fa-solid fa-location-dot"></i>

                    <div>

                        <strong>Domicilio</strong>

                        <p>Av. de las Fuentes 525,

                        Jardines del Pedregal,

                        Ciudad de México.</p>

                    </div>

                </div>

            </div>

        `

    );

}


/* =====================================================
   VISOR DE DOCUMENTOS PDF
===================================================== */

let bibliotecaPDF = null;

let documentoPDF = null;

let tareaCargaPDF = null;

let tareaRenderPDF = null;

let paginaPDF = 1;

let zoomPDF = 1;

let rutaPDFActual = "";

let sesionPDF = 0;

let renderPDFActual = 0;


/* =====================================================
   CONTROLES DEL VISOR
===================================================== */

function configurarVisorPDF() {

    escuchar("pdf-anterior", "click", () => {

        cambiarPaginaPDF(paginaPDF - 1);

    });


    escuchar("pdf-siguiente", "click", () => {

        cambiarPaginaPDF(paginaPDF + 1);

    });


    escuchar("pdf-pagina-actual", "change", () => {

        cambiarPaginaPDF(

            Number(valor("pdf-pagina-actual", 1))

        );

    });


    escuchar("pdf-zoom-menos", "click", () => {

        cambiarZoomPDF(-0.15);

    });


    escuchar("pdf-zoom-mas", "click", () => {

        cambiarZoomPDF(0.15);

    });


    escuchar("pdf-ajustar", "click", ajustarPDF);


    escuchar(

        "pdf-pantalla-completa",

        "click",

        pantallaCompletaPDF

    );


    escuchar("pdf-reintentar", "click", () => {

        if (rutaPDFActual) {

            cargarPDF(rutaPDFActual);

        }

    });


    escuchar(

        "modal-documento",

        "close",

        limpiarVisorPDF

    );


    escuchar("modal-documento", "click", evento => {

        if (evento.target === elemento("modal-documento")) {

            const rect = evento.target.getBoundingClientRect();

            if (

                evento.clientX < rect.left ||

                evento.clientX > rect.right ||

                evento.clientY < rect.top ||

                evento.clientY > rect.bottom

            ) {

                evento.target.close();

            }

        }

    });


    document.addEventListener(

        "fullscreenchange",

        actualizarIconoPantalla

    );

}


/* =====================================================
   CARGAR BIBLIOTECA PDF
===================================================== */

async function obtenerBibliotecaPDF() {

    if (!bibliotecaPDF) {

        bibliotecaPDF = await import(CONFIG.pdfJS);

        bibliotecaPDF.GlobalWorkerOptions.workerSrc =

            CONFIG.pdfWorker;

    }

    return bibliotecaPDF;

}


/* =====================================================
   ABRIR DOCUMENTO
===================================================== */

async function abrirPDF(id, indice = 0) {

    const convenio = convenios.find(

        item => item.id === String(id)

    );

    const documento = convenio?.documentos[indice];

    if (!documento) return;

    const ruta = rutaSegura(

        documento.ruta ||

        documento.archivo ||

        documento.url

    );

    if (!ruta) {

        mostrarMensaje(

            "La ruta del documento no es válida.",

            "error"

        );

        return;

    }

    const modal = elemento("modal-documento");

    if (!modal) {

        window.open(ruta, "_blank", "noopener");

        return;

    }

    escribir(

        "titulo-documento",

        documento.nombre || convenio.institucion

    );

    if (!modal.open) {

        modal.showModal();

    }

    await cargarPDF(ruta);

}


/* =====================================================
   CARGAR PDF
===================================================== */

async function cargarPDF(ruta) {

    const sesion = ++sesionPDF;

    renderPDFActual++;

    rutaPDFActual = ruta;

    paginaPDF = 1;

    zoomPDF = 1;

    if (tareaRenderPDF) {

        tareaRenderPDF.cancel();

        tareaRenderPDF = null;

    }

    const anterior = tareaCargaPDF;

    tareaCargaPDF = null;

    documentoPDF = null;

    if (anterior) {

        try {

            await anterior.destroy();

        } catch (error) {

            console.warn(error);

        }

    }

    if (sesion !== sesionPDF) return;

    mostrar("pdf-cargando", true);

    mostrar("pdf-error", false);

    mostrar("pdf-contenedor-pagina", false);

    try {

        const biblioteca = await obtenerBibliotecaPDF();

        if (sesion !== sesionPDF) return;

        tareaCargaPDF = biblioteca.getDocument(ruta);

        const documento = await tareaCargaPDF.promise;

        if (sesion !== sesionPDF) return;

        documentoPDF = documento;

        escribir(

            "pdf-total-paginas",

            documentoPDF.numPages

        );

        await ajustarPDF();

    } catch (error) {

        if (sesion !== sesionPDF) return;

        console.error("Error PDF:", error);

        mostrarErrorPDF(

            "No fue posible visualizar el documento. " +

            "Revisa la ruta del archivo PDF."

        );

    }

}


/* =====================================================
   RENDERIZAR PÁGINA PDF
===================================================== */

async function renderizarPDF() {

    if (!documentoPDF) return;

    const sesion = sesionPDF;

    const render = ++renderPDFActual;

    const documento = documentoPDF;

    const canvas = elemento("pdf-canvas");

    if (!canvas) return;

    if (tareaRenderPDF) {

        tareaRenderPDF.cancel();

        tareaRenderPDF = null;

    }

    try {

        const pagina = await documento.getPage(paginaPDF);

        if (

            sesion !== sesionPDF ||

            render !== renderPDFActual

        ) return;

        const viewport = pagina.getViewport({

            scale: zoomPDF

        });

        const escala = Math.min(

            window.devicePixelRatio || 1,

            2

        );

        const temporal = document.createElement("canvas");

        temporal.width = Math.ceil(viewport.width * escala);

        temporal.height = Math.ceil(viewport.height * escala);

        const contexto = temporal.getContext("2d");

        tareaRenderPDF = pagina.render({

            canvasContext: contexto,

            viewport,

            transform: escala === 1

                ? null

                : [escala, 0, 0, escala, 0, 0]

        });

        await tareaRenderPDF.promise;

        if (

            sesion !== sesionPDF ||

            render !== renderPDFActual

        ) return;

        canvas.width = temporal.width;

        canvas.height = temporal.height;

        canvas.style.width = viewport.width + "px";

        canvas.style.height = viewport.height + "px";

        canvas.getContext("2d").drawImage(temporal, 0, 0);

        tareaRenderPDF = null;

        mostrar("pdf-cargando", false);

        mostrar("pdf-error", false);

        mostrar("pdf-contenedor-pagina", true);

        actualizarControlesPDF();

    } catch (error) {

        if (

            error.name === "RenderingCancelledException" ||

            sesion !== sesionPDF ||

            render !== renderPDFActual

        ) return;

        mostrarErrorPDF("Error al mostrar la página del PDF.");

    }

}


/* =====================================================
   CAMBIAR PÁGINA Y ZOOM
===================================================== */

function cambiarPaginaPDF(numero) {

    if (!documentoPDF) return;

    paginaPDF = Math.max(

        1,

        Math.min(

            Math.trunc(numero) || 1,

            documentoPDF.numPages

        )

    );

    renderizarPDF();

}


function cambiarZoomPDF(cantidad) {

    if (!documentoPDF) return;

    zoomPDF = Math.max(

        0.3,

        Math.min(3, zoomPDF + cantidad)

    );

    renderizarPDF();

}


async function ajustarPDF() {

    if (!documentoPDF) return;

    const sesion = sesionPDF;

    const documento = documentoPDF;

    try {

        const pagina = await documento.getPage(paginaPDF);

        if (sesion !== sesionPDF) return;

        const viewport = pagina.getViewport({

            scale: 1

        });

        const visor = elemento("visor-pdf");

        const ancho = Math.max(

            150,

            (visor?.clientWidth || 800) - 50

        );

        zoomPDF = Math.max(

            0.3,

            Math.min(2, ancho / viewport.width)

        );

        await renderizarPDF();

    } catch (error) {

        if (sesion === sesionPDF) {

            mostrarErrorPDF("No se pudo ajustar el documento.");

        }

    }

}


function actualizarControlesPDF() {

    if (!documentoPDF) return;

    asignarValor("pdf-pagina-actual", paginaPDF);

    escribir(

        "pdf-total-paginas",

        documentoPDF.numPages

    );

    escribir(

        "pdf-zoom-valor",

        Math.round(zoomPDF * 100) + "%"

    );

    deshabilitar("pdf-anterior", paginaPDF <= 1);

    deshabilitar(

        "pdf-siguiente",

        paginaPDF >= documentoPDF.numPages

    );

}


/* =====================================================
   PANTALLA COMPLETA
===================================================== */

async function pantallaCompletaPDF() {

    const modal = elemento("modal-documento");

    if (!modal) return;

    try {

        if (document.fullscreenElement === modal) {

            await document.exitFullscreen();

        } else if (modal.classList.contains("pdf-fullscreen")) {

            modal.classList.remove("pdf-fullscreen");

        } else if (modal.requestFullscreen) {

            await modal.requestFullscreen();

        } else {

            modal.classList.add("pdf-fullscreen");

        }

    } catch (error) {

        modal.classList.toggle("pdf-fullscreen");

    }

    actualizarIconoPantalla();

    ajustarPDF();

}


function actualizarIconoPantalla() {

    const modal = elemento("modal-documento");

    const icono = elemento("pdf-icono-pantalla");

    const completa =

        document.fullscreenElement === modal ||

        modal?.classList.contains("pdf-fullscreen");

    if (icono) {

        icono.className = completa

            ? "fa-solid fa-compress"

            : "fa-solid fa-expand";

    }

}


/* =====================================================
   ERRORES Y LIMPIEZA DEL PDF
===================================================== */

function mostrarErrorPDF(mensaje) {

    mostrar("pdf-cargando", false);

    mostrar("pdf-contenedor-pagina", false);

    mostrar("pdf-error", true);

    escribir("pdf-error-mensaje", mensaje);

}


async function limpiarVisorPDF() {

    sesionPDF++;

    renderPDFActual++;

    if (tareaRenderPDF) {

        tareaRenderPDF.cancel();

        tareaRenderPDF = null;

    }

    const tarea = tareaCargaPDF;

    tareaCargaPDF = null;

    documentoPDF = null;

    rutaPDFActual = "";

    paginaPDF = 1;

    zoomPDF = 1;

    const modal = elemento("modal-documento");

    modal?.classList.remove(

        "pdf-fullscreen",

        "pantalla-completa"

    );

    if (document.fullscreenElement === modal) {

        document.exitFullscreen().catch(() => {});

    }

    mostrar("pdf-contenedor-pagina", false);

    mostrar("pdf-cargando", false);

    mostrar("pdf-error", false);

    if (tarea) {

        try {

            await tarea.destroy();

        } catch (error) {

            console.warn(error);

        }

    }

}


/* =====================================================
   MENSAJES DEL SISTEMA
===================================================== */

function mostrarMensaje(mensaje, tipo = "") {

    const contenedor = elemento("mensaje-sistema");

    if (!contenedor) {

        console.warn(mensaje);

        return;

    }

    contenedor.textContent = mensaje;

    contenedor.className =

        "mensaje-sistema " + tipo;

    contenedor.hidden = false;

}
/* =====================================================
   ACTIVIDADES INTERACTIVAS - PREPAS SEMILLERO
===================================================== */

const seleccionesPrepas = new Map();

function activarBotonesPrepa() {

    const ficha = document.getElementById("detalle-prepa");

    if (!ficha || !convenioSeleccionado) return;

    const id = convenioSeleccionado.id;

    ficha.querySelectorAll(".prepa-actividad").forEach(fila => {

        const nombre = fila.querySelector(
            ".prepa-actividad-nombre"
        )?.textContent.trim();

        const grupo = fila.querySelector(".prepa-opciones");

        if (!grupo || !nombre) return;

        const claveActividad = JSON.stringify([id, nombre]);

        grupo.querySelectorAll(".prepa-opcion").forEach((opcion, indice) => {

            const boton = document.createElement("button");

            boton.type = "button";

            boton.className = opcion.className;

            boton.innerHTML = opcion.innerHTML;

            boton.style.cursor = "pointer";

            boton.style.fontFamily = "inherit";

            boton.style.fontSize = "inherit";

            boton.dataset.valor = indice === 0 ? "si" : "no";

            boton.setAttribute(
                "aria-pressed",
                String(opcion.classList.contains("activo"))
            );

            opcion.replaceWith(boton);

            boton.addEventListener("click", () => {

                seleccionesPrepas.set(
                    claveActividad,
                    boton.dataset.valor
                );

                actualizarSeleccionPrepa(
                    grupo,
                    boton.dataset.valor
                );

            });

        });

        if (seleccionesPrepas.has(claveActividad)) {

            actualizarSeleccionPrepa(
                grupo,
                seleccionesPrepas.get(claveActividad)
            );

        }

    });

}


/* =====================================================
   CAMBIAR SELECCIÓN DE SÍ O NO
===================================================== */

function actualizarSeleccionPrepa(grupo, valor) {

    grupo.querySelectorAll(".prepa-opcion").forEach(boton => {

        const seleccionado = boton.dataset.valor === valor;

        boton.classList.toggle(
            "activo",
            seleccionado
        );

        boton.setAttribute(
            "aria-pressed",
            String(seleccionado)
        );

        const icono = boton.querySelector("i");

        if (icono) {

            icono.className = seleccionado

                ? "fa-solid fa-circle-dot"

                : "fa-regular fa-circle";

        }

    });

}


/* =====================================================
   ACTIVAR BOTONES AL ABRIR UNA PREPARATORIA
===================================================== */

const abrirDetallePrepaOriginal = abrirDetallePrepa;

abrirDetallePrepa = function(convenio) {

    abrirDetallePrepaOriginal(convenio);

    activarBotonesPrepa();

};

/* =====================================================
   FIN DEL SISTEMA
===================================================== */

/* REGISTRO LOCAL DE CONVENIOS — DEMOSTRACIÓN */
(() => {
    let db, platicas = [], logoPreview = '', guardando = false;
    const urls = new Set();
    const campo = id => elemento('registro-' + id);
    const v = id => campo(id)?.value.trim() || '';
    const lineas = id => v(id).split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    const mensaje = (texto, tipo = '') => {
        campo('mensaje').textContent = texto;
        campo('mensaje').className = tipo;
        campo('mensaje').hidden = !texto;
    };
    const abrirDB = () => new Promise((resolve, reject) => {
        const req = indexedDB.open('UMP-registro-local-v1', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('convenios', {keyPath:'id'});
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
    const leer = () => new Promise((resolve,reject) => {
        const req = db.transaction('convenios').objectStore('convenios').getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
    const guardar = registro => new Promise((resolve,reject) => {
        const tx = db.transaction('convenios','readwrite');
        tx.objectStore('convenios').add(registro);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
    });
    const urlLocal = blob => { const url = URL.createObjectURL(blob); urls.add(url); return url; };
    const incorporar = ({pdfBlob, logoBlob, ...registro}) => {
        if (convenios.some(c => c.id === registro.id)) return;
        if (pdfBlob) registro.documentos = [{nombre: pdfBlob.name || 'Convenio PDF', ruta: urlLocal(pdfBlob)}];
        if (logoBlob) registro.logo = urlLocal(logoBlob);
        convenios.unshift(normalizarConvenio(registro));
    };
    const rutaOriginal = rutaSegura;
    rutaSegura = ruta => urls.has(ruta) ? ruta : rutaOriginal(ruta);
    const datosPrepaOriginal = generarDatosPrepa;
    generarDatosPrepa = convenio => convenio.registroLocal ? datosPrepaOriginal({...convenio, demostracion:false}) : datosPrepaOriginal(convenio);
    const cargarOriginal = cargarConvenios;
    cargarConvenios = async function() {
        await cargarOriginal();
        if (!db) return;
        (await leer()).forEach(incorporar);
        refrescar();
    };
    function refrescar() {
        actualizarIndicadores(); mostrarInstituciones(); mostrarDocumentos(); mostrarConvenios();
        if (seccionActual === 'convenios') mostrarConveniosUbicacion();
    }
    const rutaNavOriginal = actualizarRuta;
    actualizarRuta = function() { rutaNavOriginal(); if(seccionActual === 'registro') escribir('titulo-pagina','Registro de convenios'); };
    const vigencia = () => ({fechaInicio:v('fecha-inicio'), fechaFin:campo('indefinido').checked ? '' : v('fecha-fin'), vigenciaIndefinida:campo('indefinido').checked, estatus:campo('pendiente').checked ? 'pendiente' : ''});
    function actualizar() {
        const prepa = v('categoria') === 'prepas-semillero';
        for (const [id, visible] of [['datos-prepa',prepa],['datos-generales',!prepa],['ubicacion-adicional',['otros','estado-de-mexico'].includes(v('alcaldia'))]]) {
            campo(id).hidden = !visible;
            campo(id).querySelectorAll('input,select,textarea,button').forEach(el => el.disabled = !visible);
        }
        campo('fecha-fin').disabled = campo('indefinido').checked;
        if(campo('indefinido').checked) campo('fecha-fin').value = '';
        const estado = obtenerEstado(vigencia());
        campo('estado').className = 'estado ' + estado;
        campo('estado').textContent = ESTADOS[estado].nombre;
        campo('ruta-destino').textContent = 'Convenios / ' + (CATEGORIAS[v('categoria')]?.nombre || 'Seleccionar categoría') + ' / ' + (UBICACIONES[v('alcaldia')] || 'Seleccionar ubicación');
    }
    function pintarPlaticas() {
        campo('lista-platicas').replaceChildren();
        if(!platicas.length) { const li=document.createElement('li'); li.textContent='Sin pláticas registradas.'; campo('lista-platicas').append(li); }
        platicas.forEach((p,i) => { const li=document.createElement('li'); li.textContent=p+' '; const b=document.createElement('button'); b.type='button'; b.textContent='Quitar'; b.className='btn btn-secundario'; b.onclick=()=>{platicas.splice(i,1);pintarPlaticas();}; li.append(b); campo('lista-platicas').append(li); });
    }
    function archivos() {
        const pdf=campo('pdf').files[0], logo=campo('logo').files[0];
        campo('pdf-info').hidden=!pdf; campo('pdf-nombre').textContent=pdf?.name || '';
        if(logoPreview) URL.revokeObjectURL(logoPreview);
        logoPreview=logo ? URL.createObjectURL(logo) : '';
        campo('logo-preview').hidden=!logo;
        if(logo) campo('logo-imagen').src=logoPreview; else campo('logo-imagen').removeAttribute('src');
    }
    document.addEventListener('DOMContentLoaded', async () => {
        const form=elemento('form-registro-convenio'); if(!form) return;
        const aviso=document.querySelector('#registro .registro-aviso p');
        if(aviso) aviso.textContent='Usa únicamente datos ficticios. Los registros y archivos se guardan en este navegador; no se publican en GitHub ni se comparten con otros usuarios.';
        form.addEventListener('change',actualizar);
        campo('pdf').addEventListener('change',archivos); campo('logo').addEventListener('change',archivos);
        for(const tipo of ['pdf','logo']) campo('quitar-'+tipo).onclick=()=>{campo(tipo).value='';archivos();};
        campo('agregar-platica').onclick=()=>{if(!v('platica-nombre') || !v('platica-fecha')) {mensaje('Escribe el nombre y fecha de la plática.','error');return;} platicas.push(v('platica-nombre')+' – '+formatearFecha(v('platica-fecha'))); campo('platica-nombre').value='';campo('platica-fecha').value='';pintarPlaticas();mensaje('');};
        const nuevoFolio=()=> 'LOCAL-'+crypto.randomUUID();
        form.addEventListener('reset',()=>setTimeout(()=>{platicas=[];pintarPlaticas();archivos();actualizar();campo('folio').value=nuevoFolio();mensaje('');},0));
        actualizar(); campo('folio').value=nuevoFolio();
        try { db=await abrirDB(); (await leer()).forEach(incorporar); refrescar(); campo('guardar').disabled=false; } catch(e) {mensaje('No se pudo habilitar el almacenamiento local.','error');return;}
        form.addEventListener('submit',async e=>{
            e.preventDefault(); if(guardando || !form.reportValidity()) return;
            if(!v('nombre') || !CATEGORIAS[v('categoria')] || !UBICACIONES[v('alcaldia')] || v('alcaldia')==='todos') {mensaje('Completa la clasificación y el nombre.','error');return;}
            const fechas=vigencia(); if(fechas.fechaInicio && fechas.fechaFin && fechas.fechaFin<fechas.fechaInicio) {mensaje('El vencimiento no puede ser anterior al inicio.','error');return;}
            const pdf=campo('pdf').files[0], logo=campo('logo').files[0];
            if(pdf && (!/\.pdf$/i.test(pdf.name) || pdf.size>20*1024*1024)) {mensaje('Selecciona un PDF de hasta 20 MB.','error');return;}
            if(logo && (!['image/jpeg','image/png'].includes(logo.type) || logo.size>5*1024*1024)) {mensaje('Selecciona un logo JPG o PNG de hasta 5 MB.','error');return;}
            const contacto=tipo=>({nombre:v(tipo+'-nombre'),correo:v(tipo+'-correo'),telefono:v(tipo+'-telefono')});
            const prepa=v('categoria')==='prepas-semillero';
            const registro={id:campo('folio').value,institucion:v('nombre'),siglas:v('siglas'),titulo:v('tipo'),categoria:v('categoria'),alcaldia:v('alcaldia'),descripcion:v('descripcion'),fechaDocumento:v('fecha-documento'),fechaFirma:v('fecha-firma'),...fechas,demostracion:true,registroLocal:true,publicado:true,activo:true,visibilidad:'publico',domicilio:{calle:v('calle'),numero:v('numero'),colonia:v('colonia'),codigoPostal:v('cp'),alcaldia:v('municipio') && ['otros','estado-de-mexico'].includes(v('alcaldia')) ? v('municipio') : nombreUbicacion(v('alcaldia')),ciudad:v('ciudad')},contacto:prepa?{}:{...contacto('contacto'),cargo:v('contacto-cargo'),extension:v('contacto-extension')},beneficios:prepa?[]:lineas('beneficios'),requisitos:prepa?[]:lineas('requisitos'),renovacion:prepa?[]:lineas('renovacion'),beneficiarios:prepa?[]:lineas('beneficiarios'),observaciones:v('observaciones'),documentos:[],actualizacion:sumarDias(fechaHoy(),0),pdfBlob:pdf||null,logoBlob:logo||null};
            if(prepa){registro.prepa={director:contacto('director'),orientador:contacto('orientador'),platicas:[...platicas],actividades:Object.fromEntries(['entregaPlaca','entregaCarpeta','visitaUMP','futbolInterprepas'].map(n=>[n,form.querySelector(`input[name="${n}"]:checked`)?.value==='true']))};registro.totalInscritos=v('total-alumnos')===''?null:Number(v('total-alumnos'));}
            guardando=true; campo('guardar').disabled=true;
            try {await guardar(registro); incorporar(registro); refrescar(); form.reset(); setTimeout(()=>{mensaje('Convenio guardado localmente: '+registro.institucion,'exito'); const b=document.createElement('button'); b.type='button'; b.className='btn btn-secundario'; b.textContent='Ver convenio'; b.onclick=()=>abrirDetalle(registro.id); campo('mensaje').append(document.createTextNode(' '),b);},0);}
            catch(err){mensaje('No se pudo completar el registro. Revisa el almacenamiento del navegador.','error');console.error(err);}
            finally{guardando=false;campo('guardar').disabled=false;}
        });
    });
})();