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

    cambiarSeccion("inicio");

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
        if (seccionActual === "ubicaciones-resultados") pintarUbicacionGeneral();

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

            seleccionarTipoBeneficio(boton.dataset.beneficio);

            return;

        }


        if (boton.dataset.programa) {

            seleccionarUbicacion("todos");

            return;

        }


        if (boton.dataset.ir) {

            cambiarSeccion(boton.dataset.ir);

            return;

        }


        if (boton.dataset.seccion) {

            cambiarSeccion(boton.dataset.seccion === "convenios" && !categoriaSeleccionada ? "dashboard" : boton.dataset.seccion);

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

        seleccionarUbicacion("todos");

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

// El seguimiento de preparatorias solo pertenece a su categoría.
function sincronizarSeguimientoPrepas() {
    const panel = elemento("registro-gestion-prepas");
    if (panel) panel.hidden = valor("registro-categoria") !== "prepas-semillero";
}

function cambiarSeccion(id) {

    const equivalencias = {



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
    if (id === "registro") sincronizarSeguimientoPrepas();


    const seccionesConvenios = [

        "ubicacion",

        "convenios",

        "detalle-convenio",

        "detalle-prepa", "ficha-prepa",
        "detalle-gubernamental", "detalle-empresarial", "detalle-academico", "detalle-intercambio",

        "beneficios-tipos", "beneficios-listado",

        "programas"

    ];


    $$(".menu-item").forEach(boton => {

        const nombre = boton.dataset.seccion;

        const fichaEnRegistro = id === "ficha-prepa" && (elemento("ficha-prepa-form")?.dataset.modo === "nuevo" || seccionAnterior === "registro");
        const activo = fichaEnRegistro ? nombre === "registro" : nombre === id || (nombre === "catalogos" && id === "detalle-institucion") || (id === "ubicaciones-resultados" && nombre === "ubicaciones-general") ||

            (
                seccionesConvenios.includes(id) &&

                nombre === ((id.startsWith("detalle-") || id === "ficha-prepa") && seccionAnterior === "ubicaciones-resultados" ? "ubicaciones-general" : "dashboard")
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
    if (id === "ubicaciones-resultados") pintarUbicacionGeneral();
    if (id === "detalle-institucion") pintarInstitucion();
    if (id === "beneficios-listado") mostrarListadoBeneficios();

    if (id === "ubicacion") {
        const prepas = categoriaSeleccionada === "prepas-semillero";
        const titulo = $("#ubicacion .encabezado-ubicacion h2");
        const descripcion = $("#ubicacion .encabezado-ubicacion p");
        if (titulo) titulo.textContent = prepas ? "Prepas semillero" : "Seleccionar ubicación";
        if (descripcion) descripcion.textContent = prepas ? "Selecciona una alcaldía para consultar sus preparatorias." : "Consulta los convenios por alcaldía o entidad federativa.";
        $$("#ubicacion .alcaldia-accion").forEach(accion => {
            accion.innerHTML = (prepas ? "Consultar preparatorias" : "Consultar convenios") + ' <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
        });
        escribir("nombre-categoria-seleccionada", nombreCategoria(categoriaSeleccionada));
    }

    if (id === "convenios") {
        const regresar = $("#convenios .listado-encabezado [data-ir]") || $("#convenios [data-ir='dashboard'], #convenios [data-ir='ubicacion']");
        if (regresar) {
            const prepas = categoriaSeleccionada === "prepas-semillero";
            regresar.dataset.ir = prepas ? "ubicacion" : "dashboard";
            regresar.innerHTML = '<i class="fa-solid fa-arrow-left" aria-hidden="true"></i> ' + (prepas ? "Regresar a alcaldías" : "Regresar a categorías");
        }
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


    historialDespuesDeNavegar();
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

        inicio: "Bienvenida",
        "ubicaciones-general": "Convenios por ubicación",
        "ubicaciones-resultados": "Convenios por ubicación / " + nombreUbicacion(ubicacionGeneral),
        registro: "Registro",
        "ficha-prepa": "Registro / Prepas semillero",
        dashboard: "Convenios",

        ubicacion: "Seleccionar ubicación",

        consulta: "Consulta general",

        reportes: "Reportes",

        catalogos: "Instituciones",
        "detalle-institucion": "Instituciones / " + (representanteInstitucion(gruposInstituciones().get(institucionActual)||[])?.institucion || "Detalle"),

        documentos: "Documentos",

        contacto: "Contacto",

        programas: "Programas académicos",

        "beneficios-tipos": "Convenios / Beneficios a la comunidad UMP",
        "beneficios-listado": "Convenios / Beneficios / " + (TIPOS_BENEFICIO[tipoBeneficioActual] || "Otros")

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

        ["detalle-convenio", "detalle-prepa", "ficha-prepa", "detalle-gubernamental", "detalle-empresarial", "detalle-academico", "detalle-intercambio"]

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

    ubicacionSeleccionada = "todos";
    asignarValor("filtro-ubicacion-categoria", "todos");
    asignarValor("buscar-institucion-ubicacion", "");

    paginaUbicacion = 1;

    escribir(

        "nombre-categoria-seleccionada",

        nombreCategoria(categoriaSeleccionada)

    );

    mostrar("categoria-seleccionada", true);

    cambiarSeccion(categoriaSeleccionada === "prepas-semillero" ? "ubicacion" :
        categoriaSeleccionada === "beneficios" ? "beneficios-tipos" : "convenios");

}


/* =====================================================
   SELECCIONAR UBICACIÓN
===================================================== */

function seleccionarUbicacion(ubicacion) {

    if (!categoriaSeleccionada) {
        cambiarSeccion("dashboard");
        return;
    }

    ubicacionSeleccionada = ubicacionClave(ubicacion);
    asignarValor("filtro-ubicacion-categoria", ubicacionSeleccionada);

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

        fechaInicio: item.fechaInicio || item.fechaFirma || "",

        fechaFin:

            item.fechaFin ||

            item.fechaVencimiento ||

            (!item.vigenciaIndefinida && item.duracion !== "personalizada" && item.fechaFirma ? sumarAniosVigencia(item.fechaInicio || item.fechaFirma, item.duracion || 1) : ""),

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
        ...(categoria === "beneficios" ? {tipoBeneficio: Object.keys(TIPOS_BENEFICIO)[(Object.keys(UBICACIONES).indexOf(ubicacion)+indice)%5]} : {}),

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

function sumarAniosVigencia(fecha, anios) {
    const inicio = convertirFecha(fecha);
    const n = Number(anios);
    if (!inicio || !Number.isInteger(n) || n < 1 || n > 5) return "";
    const y = inicio.getFullYear() + n, m = inicio.getMonth();
    return sumarDias(new Date(y, m, Math.min(inicio.getDate(), new Date(y, m + 1, 0).getDate())), 0);
}

function obtenerEstado(convenio) {
    const hoy = fechaHoy();
    const inicio = convertirFecha(convenio.fechaInicio || convenio.fechaFirma);
    const fin = convertirFecha(convenio.fechaFin);
    if (inicio && fin && fin < inicio) return "sin-vigencia";
    if (fin && fin < hoy) return "vencido";
    if (inicio && inicio > hoy) return "pendiente";
    // La fecha futura no se guarda como pendiente manual.
    if (convenio.pendienteFirma === true || convenio.formalizado === false ||
        (convenio.pendienteFirma == null && ["pendiente-de-firma", "en-tramite"].includes(clave(convenio.estatus))) ||
        (convenio.pendienteFirma == null && !convenio.fechaFirma && clave(convenio.estatus) === "pendiente")) return "pendiente";
    if (convenio.vigenciaIndefinida && !fin) return "indefinido";
    if (!fin || !inicio) return "sin-vigencia";
    return diferenciaDias(fin, hoy) <= CONFIG.diasPorVencer ? "por-vencer" : "vigente";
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


// Logo institucional: admite rutas del repositorio y archivos locales autorizados.
function generarLogoListado(convenio) {
    const icono = CATEGORIAS[convenio.categoria]?.icono || "fa-building";
    const alternativo = `<i class="fa-solid ${icono} icono-institucion" aria-hidden="true"></i>`;
    const logo = rutaSegura(convenio.logo || representanteInstitucion(gruposInstituciones().get(identidadInstitucion(convenio)) || [])?.logo);
    if (!logo) return alternativo;
    return `<span class="logo-institucion-listado"><img src="${escapar(logo)}" alt="" loading="lazy" data-logo-listado><span hidden>${alternativo}</span></span>`;
}

// Captura errores de imágenes, incluso en filas creadas dinámicamente.
document.addEventListener("error", evento => {
    const imagen = evento.target;
    if (!(imagen instanceof HTMLImageElement) || !imagen.hasAttribute("data-logo-listado")) return;
    const alternativa = imagen.nextElementSibling;
    imagen.remove();
    if (alternativa) alternativa.hidden = false;
}, true);

function esEjemploConvenio(c) {
    return !!c && c.demostracion === true && String(c.id).startsWith('DEMO-');
}
function esPrepaEjemplo(c) {
    return c?.categoria === 'prepas-semillero' && esEjemploConvenio(c);
}
function esConvenioEditable(c) {
    return !!c?.id && Object.hasOwn(CATEGORIAS,c.categoria);
}
function esPrepaEditable(c) {
    return c?.categoria === 'prepas-semillero' && esConvenioEditable(c);
}
function botonEditarConvenio(c, texto=false) {
    if(!esConvenioEditable(c))return '';
    return `<button type="button" class="${texto?'btn btn-secundario':'btn-accion'} btn-editar" data-editar-convenio="${escapar(c.id)}" title="Editar convenio" aria-label="Editar convenio de ${escapar(c.institucion)}"><i class="fa-solid fa-pen" aria-hidden="true"></i>${texto?' Editar':''}</button>`;
}
// Solo reemplaza una fila del catálogo en la copia local de prueba. El JSON original nunca cambia.
function copiaEditableConvenio(c) {
    return {...c,alcaldia:c.ubicacion||ubicacionClave(c.alcaldia),
        edicionDemostrativa:esEjemploConvenio(c),edicionCatalogoLocal:!esEjemploConvenio(c)&&!c.registroLocal};
}
function permitirSuperposicionLocal(original, registro) {
    return registro.registroLocal===true && registro.demostracion===true &&
        original.categoria===registro.categoria &&
        ((esEjemploConvenio(original)&&registro.edicionDemostrativa===true&&esEjemploConvenio(registro)) ||
         (!esEjemploConvenio(original)&&registro.edicionCatalogoLocal===true));
}
function combinarEdicionConvenio(original, cambios) {
    const esObjeto=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
    const resultado={...original};
    for(const [k,v] of Object.entries(cambios)) resultado[k]=esObjeto(v)&&esObjeto(original?.[k])?combinarEdicionConvenio(original[k],v):v;
    return resultado;
}
function generarFilaUbicacion(convenio) {

    const icono = CATEGORIAS[convenio.categoria]?.icono

        || "fa-building";

    return `

        <tr class="fila-institucion">

            <td>

                <div class="institucion-listado">

                    ${generarLogoListado(convenio)}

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

            <td>${escapar(nombreUbicacion(convenio.ubicacion))}</td>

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

            <td class="columna-acciones"><div class="acciones-listado">

                <button

                    type="button"

                    class="btn-accion btn-consultar"

                    data-consultar="${escapar(convenio.id)}"

                    title="Consultar convenio"

                    aria-label="Consultar convenio">

                    <i class="fa-regular fa-eye"></i>

                </button>
                ${botonEditarConvenio(convenio)}
                </div>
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
    escuchar("filtro-ubicacion-categoria", "change", () => {
        ubicacionSeleccionada = ubicacionClave(valor("filtro-ubicacion-categoria", "todos"));
        paginaUbicacion = 1;
        actualizarRuta();
        mostrarConveniosUbicacion();
    });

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

                <div class="institucion-listado">
                    ${generarLogoListado(convenio)}
                    <div class="institucion-identidad-listado">
                <strong>${escapar(convenio.institucion)}</strong>${incluirEnReportes(convenio)?`<button type="button" class="btn btn-secundario" data-institucion="${escapar(identidadInstitucion(convenio))}">Ver institución</button>`:""}

                ${convenio.demostracion

                    ? `<div class="etiqueta-demostracion">

                        Ejemplo demostrativo

                       </div>`

                    : ""}

                    </div>
                </div>
            </td>

            <td>${escapar(nombreCategoria(convenio.categoria))}</td>

            <td>${escapar(formatearFecha(convenio.fechaInicio))}</td>

            <td>${escapar(fechaVencimiento(convenio))}</td>

            <td>${generarEstado(convenio)}</td>

            <td><div class="acciones-listado">

                <button

                    type="button"

                    class="btn-accion"

                    data-consultar="${escapar(convenio.id)}"

                    aria-label="Consultar convenio">

                    <i class="fa-regular fa-eye"></i>

                </button>
                ${botonEditarConvenio(convenio)}
                </div>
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

    const logo = rutaSegura(convenio.logo || representanteInstitucion(gruposInstituciones().get(identidadInstitucion(convenio)) || [])?.logo);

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
                ${botonEditarConvenio(convenio,true)}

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

        "detalle-prepa", "ficha-prepa", "detalle-gubernamental", "detalle-empresarial", "detalle-academico", "detalle-intercambio"

    ].includes(seccionActual)) {

        seccionAnterior = seccionActual;

    }


    convenioSeleccionado = convenio;


    if (convenio.categoria === "intercambio") { abrirDetalleIntercambio(convenio); return; }
    if (convenio.categoria === "academico") { abrirDetalleAcademico(convenio); return; }
    if (convenio.categoria === "empresariales") { abrirDetalleEmpresarial(convenio); return; }
    if (convenio.categoria === "gubernamentales") { abrirDetalleGubernamental(convenio); return; }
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
    if (seccionActual === "detalle-intercambio") contenidoHTML("int-estado", generarEstado(convenioSeleccionado));
    if (seccionActual === "detalle-academico") contenidoHTML("acad-estado", generarEstado(convenioSeleccionado));
    if (seccionActual === "detalle-empresarial" && !elemento("detalle-empresarial").classList.contains("emp-editando")) contenidoHTML("emp-estado", generarEstado(convenioSeleccionado));
    if (seccionActual === "detalle-gubernamental" && !elemento("detalle-gubernamental").classList.contains("gub-editando")) contenidoHTML("gub-estado", generarEstado(convenioSeleccionado));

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

    if (typeof domicilio?.texto === 'string' && domicilio.texto.trim()) return domicilio.texto;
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

// Cambiar a false después de la presentación para excluir pruebas locales
// del directorio, reportes y documentos, sin borrar sus registros.
const INCLUIR_PRUEBAS_LOCALES_EN_REPORTES = true;
function incluirEnReportes(item) {
    return !item.demostracion || (INCLUIR_PRUEBAS_LOCALES_EN_REPORTES && item.registroLocal === true);
}

function actualizarIndicadores() {

    const reales = convenios.filter(

        incluirEnReportes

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

// Identidad compartida; compatibilidad con registros anteriores sin identificador.
function identidadInstitucion(c) {
    return c.institucionId || 'INST-' + clave(c.institucion);
}
let institucionActual = '';
function gruposInstituciones() {
    const grupos = new Map();
    for (const c of convenios.filter(incluirEnReportes)) {
        const id = identidadInstitucion(c);
        if (!grupos.has(id)) grupos.set(id, []);
        grupos.get(id).push(c);
    }
    return grupos;
}
function representanteInstitucion(items) {
    return items.find(c => !c.demostracion && c.logo) || items.find(c => c.logo) || items[0];
}
function mostrarInstituciones() {
    contenidoHTML('instituciones-grid', [...gruposInstituciones()].map(([id, items]) => {
        const c = representanteInstitucion(items), logo = rutaSegura(c.logo);
        return `<article class="institucion-card"><div class="institucion-logo">${logo ? `<img class="imagen-institucion" src="${escapar(logo)}" alt="Logo institucional">` : '<i class="fa-solid fa-building"></i>'}</div><h3 class="nombre-institucion">${escapar(c.institucion)}</h3><p>${escapar(c.siglas)}</p><p>${items.length} convenio(s) asociado(s)</p>${items.every(x=>x.demostracion)?'<small class="etiqueta-demostracion">Registro de prueba</small>':''}<button type="button" class="btn btn-secundario" data-institucion="${escapar(id)}">Consultar institución</button></article>`;
    }).join(''));
    actualizarSelectorInstituciones();
    if(seccionActual==='detalle-institucion') pintarInstitucion();
}
function actualizarSelectorInstituciones() {
    const select=elemento('registro-institucion-existente'); if(!select)return;
    const previo=select.value;
    select.replaceChildren(new Option('Seleccionar institución',''));
    for(const [id,items] of gruposInstituciones()) select.add(new Option(representanteInstitucion(items).institucion,id));
    select.value=previo;
}
function pintarInstitucion() {
    const items=gruposInstituciones().get(institucionActual)||[];
    const c=representanteInstitucion(items);
    escribir('institucion-detalle-nombre',c?.institucion||'Institución');
    escribir('institucion-detalle-subtitulo',c?.siglas||'');
    escribir('institucion-detalle-total',items.length);
    contenidoHTML('institucion-detalle-datos',c?`${generarLogoListado(c)}<div><strong>${escapar(c.institucion)}</strong><p>${escapar(nombreUbicacion(c.ubicacion))}</p></div>`:'');
    contenidoHTML('institucion-detalle-convenios',items.map(x=>`<article class="institucion-convenio-card"><div style="flex:1"><h3>${escapar(nombreCategoria(x.categoria))}</h3><p>${escapar(x.titulo)}</p><small>${escapar(formatearFecha(x.fechaInicio))} — ${escapar(fechaVencimiento(x))}</small>${x.demostracion?'<p class="etiqueta-demostracion">Registro de prueba</p>':''}</div>${generarEstado(x)}<button type="button" class="btn btn-secundario" data-consultar="${escapar(x.id)}"><i class="fa-regular fa-eye"></i> Consultar</button>${botonEditarConvenio(x,true)}</article>`).join(''));
    mostrar('institucion-detalle-vacio',!items.length);
    deshabilitar('institucion-agregar-convenio',!items.length);
}
function abrirInstitucion(id) { institucionActual=id; cambiarSeccion('detalle-institucion'); }

/* =====================================================
   DOCUMENTOS INSTITUCIONALES
===================================================== */

function mostrarDocumentos() {

    const busqueda = normalizar(

        valor("buscar-documento")

    );

    const documentos = [];

    convenios

        .filter(incluirEnReportes)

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

    // La ficha de consulta es de solo lectura.

};

/* =====================================================
   FIN DEL SISTEMA
===================================================== */

/* REGISTRO LOCAL DE CONVENIOS — DEMOSTRACIÓN */
(() => {
    let db, platicas = [], logoPreview = '', guardando = false, editando = null, pdfAnterior = null, logoAnterior = null;
    let origenEdicion='convenios', abriendoEdicion=false, camposInicialesEdicion=null, sucioEdicion=false;
    let registroFichaAbierta=false;
    const registroEtiquetas={
        'prepas-semillero':['Ficha de Prepas semillero','Beneficios y condiciones'],
        'gubernamentales':['Ficha de convenio gubernamental','Beneficios y condiciones'],
        'empresariales':['Ficha de convenio empresarial','Beneficios y condiciones'],
        'academico':['Ficha de convenio académico','Colaboración académica y condiciones'],
        'intercambio':['Ficha de intercambio','Condiciones y acuerdos de intercambio'],
        'beneficios':['Ficha de beneficios','Beneficios y descuentos'],
        'servicio-social':['Ficha de servicio social','Actividades de servicio social y condiciones'],
        'practicas-profesionales':['Ficha de prácticas profesionales','Actividades de prácticas y condiciones'],
        'bolsa-de-trabajo':['Ficha de bolsa de trabajo','Oportunidades laborales y condiciones']
    };
    function pintarRegistroGuiado(abierto=false, edicion=false) {
        registroFichaAbierta=abierto||edicion;
        const s=elemento('registro');
        s.classList.toggle('registro-ficha-activa',registroFichaAbierta);
        s.dataset.categoriaRegistro=v('categoria');
        campo('seleccion-guiada').hidden=false;
        campo('captura-guiada').hidden=!registroFichaAbierta;
        campo('continuar-contenedor').hidden=registroFichaAbierta;
        campo('resumen-guiado').hidden=edicion;
        campo('paso-seleccion').classList.toggle('actual',!registroFichaAbierta);
        campo('paso-captura').classList.toggle('actual',registroFichaAbierta);
        campo('paso-seleccion').setAttribute('aria-current',registroFichaAbierta?'false':'step');
        campo('paso-captura').setAttribute('aria-current',registroFichaAbierta?'step':'false');
        const cat=CATEGORIAS[v('categoria')], etiquetas=registroEtiquetas[v('categoria')];
        campo('titulo-ficha').textContent=etiquetas?.[0]||'Ficha del convenio';
        campo('icono-categoria').className='fa-solid '+(cat?.icono||'fa-folder-open');
        const existente=document.querySelector('[name="modoInstitucion"]:checked')?.value==='existente';
        campo('contexto-ficha').textContent=(existente?(v('nombre')||'Institución registrada'):'Institución nueva')+' · '+(UBICACIONES[v('alcaldia')]||'Sin ubicación');
        const genericos=campo('datos-generales');
        const t=genericos?.querySelector('article:nth-of-type(2) h3');
        if(t)t.textContent=etiquetas?.[1]||'Beneficios y condiciones';
        const lab=genericos?.querySelector('label[for="registro-beneficios"]');
        if(lab)lab.textContent=({'servicio-social':'Actividades y apoyos previstos (uno por línea)','practicas-profesionales':'Actividades y áreas de prácticas (uno por línea)','bolsa-de-trabajo':'Oportunidades y beneficios laborales (uno por línea)','academico':'Acuerdos y beneficios académicos (uno por línea)','intercambio':'Acuerdos y beneficios de intercambio (uno por línea)'})[v('categoria')]||'Beneficios otorgados (uno por línea)';
    }
    function elegirFichaRegistro() {
        if(editando||guardando)return false;
        mensaje('');
        const existente=document.querySelector('[name="modoInstitucion"]:checked')?.value==='existente';
        if(existente&&!gruposInstituciones().has(v('institucion-id'))) {
            mensaje('Selecciona una institución registrada.','error');campo('institucion-existente').focus();return false;
        }
        for(const k of ['categoria','alcaldia',...(v('categoria')==='beneficios'?['tipo-beneficio']:[])]) {
            if(!v(k)||!campo(k).checkValidity()||(k==='categoria'&&!CATEGORIAS[v(k)])||(k==='alcaldia'&&!UBICACIONES[v(k)])){
                mensaje(k==='categoria'?'Selecciona el tipo de convenio.':k==='alcaldia'?'Selecciona la alcaldía o ubicación del convenio.':'Selecciona el tipo de beneficio.','error');campo(k).focus();return false;
            }
        }
        actualizar();

        // El bot continúa con los mismos campos originales, mientras la captura manual
        // de preparatorias se abre en la ficha específica que ya existe.
        if(v('categoria')==='prepas-semillero'&&formFicha()){
            abrirNuevaFicha();return true;
        }
        pintarRegistroGuiado(true);
        campo('titulo-ficha').scrollIntoView({block:'start',behavior:'smooth'});
        if(!campo('nombre').readOnly)campo('nombre').focus({preventScroll:true});
        return true;
    }
    function prepararOtroConvenio(id, conservar={}) {
        const form=elemento('form-registro-convenio');
        form.reset();
        if(seccionActual!=='registro')cambiarSeccion('registro');
        setTimeout(()=>{
            if(id&&gruposInstituciones().has(id)){
                formModo('existente');actualizarSelectorInstituciones();campo('institucion-existente').value=id;actualizarModoInstitucion(true);
            }
            for(const [k,val] of Object.entries(conservar))if(campo(k))campo(k).value=val;
            actualizar();pintarRegistroGuiado(false);campo('categoria').focus();
        },0);
    }

    let quitarPdfEdicion=false, quitarLogoEdicion=false;
    const opcionesEdicion=[];
    const camposLista=['beneficios','requisitos','renovacion','beneficiarios'];
    const valorLista=x=>lista(x).map(y=>typeof y==='string'?y:[y.porcentaje,y.titulo||y.nombre,y.descripcion].filter(Boolean).join(' ')).join('\n');
    function asignarCampoEdicion(k,val) {
        const el=campo(k); if(!el)return;
        if(el.tagName==='SELECT'&&val!==null&&val!==undefined&&String(val)!==''&&!Array.from(el.options).some(o=>o.value===String(val))) {
            const o=new Option(String(val),String(val));el.add(o);opcionesEdicion.push(o);
        }
        el.value=val??'';
    }
    function modoEdicionGeneral(activo) {
        const seccion=elemento('registro');
        pintarRegistroGuiado(activo,activo);
        seccion.classList.toggle('registro-edicion-activa',activo);
        elemento('registro-titulo-principal').textContent=activo?'Editar convenio · '+nombreCategoria(editando.categoria):'Registro de convenios';
        elemento('registro-subtitulo-principal').textContent=activo?editando.institucion+' · Folio '+editando.id:'Alta de instituciones y seguimiento de convenios';
        elemento('registro-edicion-guardar').hidden=!activo;
        elemento('registro-edicion-info').hidden=!activo;
        elemento('registro-edicion-info').textContent=activo?'Modifica los datos de este convenio y guarda los cambios. Esta es una edición local de prueba; no cambia el catálogo de GitHub.':'';
        const b=elemento('registro-regresar-principal'), cancel=elemento('registro-cancelar-principal');
        if(activo){b.removeAttribute('data-ir');cancel.removeAttribute('data-ir');}
        else {b.dataset.ir='dashboard';cancel.dataset.ir='dashboard';}
        campo('vinculacion-institucion').hidden=activo;
        campo('limpiar').hidden=activo;

        if(!activo){campo('nombre').readOnly=false;campo('siglas').readOnly=false;campo('categoria').disabled=false;}
        actualizarRuta();
    }
    function capturaEdicion() {
        return Object.fromEntries(Array.from(elemento('form-registro-convenio').elements).filter(el=>el.id&&el.type!=='file').map(el=>[el.id,el.type==='checkbox'||el.type==='radio'?el.checked:el.value]));
    }
    function camposSinCambios(...ks) {
        return !!camposInicialesEdicion && ks.every(k=>camposInicialesEdicion['registro-'+k]===(campo(k)?.type==='checkbox'?campo(k).checked:campo(k)?.value));
    }
    function actualizarEncabezadoEdicion() {
        if(editando)elemento('registro-edicion-guardar').disabled=guardando;
    }
    function salirEdicionGeneral() {
        if(!editando||guardando)return;
        if(sucioEdicion&&!window.confirm('¿Salir sin guardar los cambios de este convenio?'))return;
        const destino=origenEdicion;
        elemento('form-registro-convenio').reset();
        editando=null;modoEdicionGeneral(false);convenioSeleccionado=null;
        cambiarSeccion(elemento(destino)?destino:'convenios');
    }
    async function abrirEdicionConvenio(id,origen) {
        if(guardando||abriendoEdicion)return;
        const c=convenios.find(x=>String(x.id)===String(id));
        if(!esConvenioEditable(c)){mostrarMensaje('No se encontró el convenio seleccionado.','error');return;}
        if(c.categoria==='prepas-semillero'){await abrirEdicionFicha(c.id,origen);return;}
        if(c.categoria==='gubernamentales'){await abrirEdicionGub(c,origen);return;}
        if(c.categoria==='empresariales'){await abrirEdicionEmp(c,origen);return;}
        abriendoEdicion=true;
        try {
            await asegurarDB();
            const raw=(await leer()).find(x=>String(x.id)===String(id)&&categoriaClave(x.categoria)===c.categoria);
            if(!raw&&c.registroLocal)throw Error('No se encontró el registro local.');
            const r=raw?{...normalizarConvenio(raw),...raw,alcaldia:c.ubicacion,categoria:c.categoria}:copiaEditableConvenio(c);
            const form=elemento('form-registro-convenio');
            form.reset();
            // Esperar los manejadores de reset existentes antes de cargar el convenio.
            await new Promise(resolve=>setTimeout(resolve,0));
            origenEdicion=origen||'convenios';convenioSeleccionado=c;
            cargarEdicion(r);modoEdicionGeneral(true);cambiarSeccion('registro');
            camposInicialesEdicion=capturaEdicion();sucioEdicion=false;
            actualizarEncabezadoEdicion();
            campo('nombre').focus();
        }catch(e){console.error(e);mostrarMensaje('No se pudo abrir la edición del convenio.','error');}
        finally{abriendoEdicion=false;}
    }

    // Fichas adicionales: cada categoría se guarda como convenio independiente.
    function configurarMultiples(form) {
        const opciones=campo('multiple-opciones'), tabs=campo('fichas-tabs'), fichas=campo('fichas-adicionales'), plantilla=campo('template-adicional');
        if(!opciones||!tabs||!fichas||!plantilla)return;
        const checks=Array.from(opciones.querySelectorAll('input'));
        const extras={
            'prepas-semillero':['Director','Orientador','Actividades de vinculación'],
            gubernamentales:['Tipo de institución','Ámbito','Responsable','Seguimiento'],
            empresariales:['Razón social','Nombre comercial','Responsable','Seguimiento'],
            beneficios:['Tipo de beneficio','Población beneficiaria','Sitio web'],
            academico:['Tipo de colaboración','Ámbito','Responsable','Seguimiento'],
            intercambio:['País','Ámbito','Responsable','Áreas de intercambio'],
            'servicio-social':['Programa','Horas requeridas','Responsable'],
            'practicas-profesionales':['Carreras participantes','Plazas disponibles','Horario','Duración'],
            'bolsa-de-trabajo':['Perfil solicitado','Vacantes','Contacto']
        };
        let activa='';
        function sincronizar(){
            const si=form.querySelector('[name="registro-multiple"]:checked')?.value==='si';
            opciones.hidden=!si;
            checks.forEach(c=>{c.disabled=!si||c.value===v('categoria');if(c.value===v('categoria'))c.checked=false;});
            const elegidas=si?checks.filter(c=>c.checked&&!c.disabled).map(c=>c.value):[];
            for(const f of Array.from(fichas.children))if(!elegidas.includes(f.dataset.categoria))f.remove();
            for(const cat of elegidas){
                if(Array.from(fichas.children).some(f=>f.dataset.categoria===cat))continue;
                const f=plantilla.content.firstElementChild.cloneNode(true);f.dataset.categoria=cat;
                f.querySelector('[data-ficha-titulo]').textContent=nombreCategoria(cat);
                const panel=f.querySelector('[data-ficha-especifica]');panel.className='registro-grid registro-grid-2';
                for(const [key,label] of [['titulo','Título del convenio'],['descripcion','Descripción'],['beneficios','Beneficios (uno por línea)'],['requisitos','Requisitos (uno por línea)'],...extras[cat].map(x=>['extra-'+clave(x),x])]){
                    const l=document.createElement('label');l.textContent=label;const input=document.createElement(['descripcion','beneficios','requisitos'].includes(key)?'textarea':'input');input.dataset.campo=key;l.append(input);panel.append(l);
                }
                fichas.append(f);
            }
            if(!elegidas.includes(activa))activa=elegidas[0]||'';
            tabs.replaceChildren();tabs.hidden=!elegidas.length;
            for(const cat of elegidas){const b=document.createElement('button');b.type='button';b.textContent=nombreCategoria(cat);b.setAttribute('aria-selected',String(cat===activa));b.onclick=()=>{activa=cat;sincronizar();};tabs.append(b);}
            for(const f of fichas.children)f.hidden=f.dataset.categoria!==activa;
        }
        form.addEventListener('change',e=>{if(e.target.matches('[name="registro-multiple"],[name="registro-multiple-categoria"],#registro-categoria'))sincronizar();});
        form.addEventListener('reset',()=>setTimeout(()=>{fichas.replaceChildren();activa='';sincronizar();},0));
        sincronizar();
    }
    function registrosAdicionales(base){
        const fichas=campo('fichas-adicionales');if(!fichas)return [];
        return Array.from(fichas.children).map(f=>{
            const datos=Object.fromEntries(Array.from(f.querySelectorAll('[data-campo]')).map(el=>[el.dataset.campo,el.type==='file'?el.files[0]:el.value.trim()]));
            if(datos.fechaFin&&datos.fechaInicio&&datos.fechaFin<datos.fechaInicio)throw Error('Revisa las fechas de '+nombreCategoria(f.dataset.categoria));
            if(datos.pdf&&(!/\.pdf$/i.test(datos.pdf.name)||datos.pdf.size>20*1024*1024))throw Error('PDF inválido o mayor de 20 MB.');
            const cat=f.dataset.categoria;
            return {id:'LOCAL-'+crypto.randomUUID(),institucionId:base.institucionId,institucion:base.institucion,siglas:base.siglas,alcaldia:base.alcaldia,ubicacion:base.alcaldia,domicilio:base.domicilio,contacto:base.contacto,logo:base.logo,logoBlob:base.logoBlob,categoria:cat,titulo:datos.titulo||'Convenio de '+nombreCategoria(cat),descripcion:datos.descripcion,fechaFirma:datos.fechaFirma,fechaInicio:datos.fechaInicio||datos.fechaFirma,fechaFin:datos.fechaFin,duracion:'personalizada',beneficios:datos.beneficios.split(/\r?\n/).filter(Boolean),requisitos:datos.requisitos.split(/\r?\n/).filter(Boolean),apartados:Object.entries(datos).filter(([k,v])=>k.startsWith('extra-')&&v).map(([k,v])=>({titulo:k.slice(6).replace(/-/g,' '),descripcion:v})),datosAdicionales:Object.fromEntries(Object.entries(datos).filter(([k])=>k.startsWith('extra-'))),documentos:[],pdfBlob:datos.pdf||null,demostracion:true,registroLocal:true,publicado:true,activo:true,visibilidad:'publico'};
        });
    }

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
        for(const r of (Array.isArray(registro)?registro:[registro])) tx.objectStore('convenios').put(r);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
    });
    const urlLocal = blob => { const url = URL.createObjectURL(blob); urls.add(url); return url; };
    const incorporar = ({pdfBlob, logoBlob, ...registro}) => {
        const anterior = convenios.find(c => c.id === registro.id);
        if (anterior && !anterior.registroLocal && !permitirSuperposicionLocal(anterior,registro)) return;
        if (anterior) { for (const ruta of [anterior.logo, ...anterior.documentos.map(d=>d.ruta)]) { if(urls.delete(ruta)) URL.revokeObjectURL(ruta); } convenios = convenios.filter(c=>c.id!==registro.id); }
        if (pdfBlob) registro.documentos = [{nombre: pdfBlob.name || 'Convenio PDF', ruta: urlLocal(pdfBlob)}];
        if (logoBlob) registro.logo = urlLocal(logoBlob);
        convenios.unshift(normalizarConvenio(registro));
    };
    const rutaOriginal = rutaSegura;
    rutaSegura = ruta => urls.has(ruta) ? ruta : rutaOriginal(ruta);
    const datosPrepaOriginal = generarDatosPrepa;
    generarDatosPrepa = convenio => convenio.registroLocal ? datosPrepaOriginal({...convenio, demostracion:false}) : datosPrepaOriginal(convenio);
    // Una sola apertura, independiente de la inicialización visual del formulario.
    let aperturaDB;
    const asegurarDB = () => aperturaDB || (aperturaDB = abrirDB().then(base => (db = base)));
    const cargarOriginal = cargarConvenios;
    cargarConvenios = async function() {
        await cargarOriginal();
        try {
            await asegurarDB();
            (await leer()).forEach(incorporar);
            await actualizarSelector();
            refrescar();
        } catch (error) {
            console.error('Error al recuperar registros locales:', error);
            mostrarMensaje('No se pudieron recuperar los registros locales. No borres los datos del navegador.', 'error');
        }
    };
    function refrescar() {
        for (const render of [actualizarIndicadores, mostrarInstituciones, mostrarDocumentos, mostrarConvenios]) { try { render(); } catch(error) { console.error("Error de visualización:", error); } }
        if (seccionActual === 'convenios') mostrarConveniosUbicacion();
        if (seccionActual === 'beneficios-listado') mostrarListadoBeneficios();
    }
    const rutaNavOriginal = actualizarRuta;
    actualizarRuta = function() { rutaNavOriginal(); if(seccionActual === 'registro') escribir('titulo-pagina',editando?'Convenios / Editar / '+editando.institucion:'Registro de convenios'); };
    const vigencia = () => ({fechaInicio:v('fecha-inicio'), fechaFin:campo('indefinido').checked ? '' : v('fecha-fin'), vigenciaIndefinida:campo('indefinido').checked, duracion:v('duracion'), pendienteFirma:campo('pendiente').checked, estatus:campo('pendiente').checked ? 'pendiente-de-firma' : ''});
    let inicioAutomatico = '';
    function actualizarFechas(evento) {
        const id = evento?.target?.id;
        if (id === 'registro-fecha-firma' && (!v('fecha-inicio') || v('fecha-inicio') === inicioAutomatico)) {
            campo('fecha-inicio').value = v('fecha-firma'); inicioAutomatico = v('fecha-firma');
        }
        if (!v('fecha-inicio') && v('fecha-firma')) { campo('fecha-inicio').value = v('fecha-firma'); inicioAutomatico = v('fecha-firma'); }
        if (id === 'registro-indefinido') campo('duracion').value = campo('indefinido').checked ? 'indefinida' : '1';
        campo('indefinido').checked = v('duracion') === 'indefinida';
        campo('fecha-fin').disabled = campo('indefinido').checked;
        campo('fecha-fin').readOnly = v('duracion') !== 'personalizada';
        if (campo('indefinido').checked) campo('fecha-fin').value = '';
        else if (v('duracion') !== 'personalizada') campo('fecha-fin').value = sumarAniosVigencia(v('fecha-inicio'), v('duracion'));
        const fechas = vigencia(), estado = obtenerEstado(fechas), fin = convertirFecha(fechas.fechaFin);
        campo('fecha-fin').setCustomValidity(fechas.fechaInicio && fechas.fechaFin && fechas.fechaFin < fechas.fechaInicio ? 'El vencimiento no puede ser anterior al inicio.' : '');
        campo('estado').className = 'estado ' + estado;
        campo('estado').textContent = ESTADOS[estado].nombre;
        campo('dias-restantes').textContent = estado === 'indefinido' ? 'Sin vencimiento' : !fin || estado === 'pendiente' || estado === 'sin-vigencia' ? '—' : estado === 'vencido' ? 'Venció hace ' + Math.abs(diferenciaDias(fin, fechaHoy())) + ' días' : diferenciaDias(fin, fechaHoy()) + ' días';
    }
    function actualizar(evento) {
        const prepa = v('categoria') === 'prepas-semillero';
        sincronizarSeguimientoPrepas();
        for (const [id, visible] of [['datos-prepa',prepa],['datos-generales',!prepa],['ubicacion-adicional',['otros','estado-de-mexico'].includes(v('alcaldia'))]]) {
            campo(id).hidden = !visible;
            campo(id).querySelectorAll('input,select,textarea,button').forEach(el => el.disabled = !visible);
        }
        actualizarGubRegistro(); actualizarEmpRegistro(); actualizarRegistroBeneficio(); actualizarAcadRegistro(); actualizarIntRegistro();
        actualizarFechas(evento);
        campo('ruta-destino').textContent = 'Convenios / ' + (CATEGORIAS[v('categoria')]?.nombre || 'Seleccionar categoría') + ' / ' + (UBICACIONES[v('alcaldia')] || 'Seleccionar ubicación');
        if(registroFichaAbierta)pintarRegistroGuiado(!editando,!!editando);

    }
    function pintarPlaticas() {
        campo('lista-platicas').replaceChildren();
        if(!platicas.length) { const li=document.createElement('li'); li.textContent='Sin pláticas registradas.'; campo('lista-platicas').append(li); }
        platicas.forEach((p,i) => { const li=document.createElement('li'); li.textContent=(typeof p==='string'?p:(p.nombre||p.titulo||'Plática')+' – '+formatearFecha(p.fecha))+' '; const b=document.createElement('button'); b.type='button'; b.textContent='Quitar'; b.className='btn btn-secundario'; b.onclick=()=>{platicas.splice(i,1);pintarPlaticas();}; li.append(b); campo('lista-platicas').append(li); });
    }

    async function actualizarSelector() {
        if(!db || !campo('prepa-existente')) return;
        const select=campo('prepa-existente'), previo=select.value;
        select.replaceChildren(new Option('Seleccionar preparatoria',''));
        (await leer()).filter(r=>categoriaClave(r.categoria)==='prepas-semillero').sort((a,b)=>a.institucion.localeCompare(b.institucion,'es')).forEach(r=>select.add(new Option(r.institucion+' — '+nombreUbicacion(r.alcaldia),r.id)));
        select.value=previo; select.disabled=false;
        campo('editar-prepa').disabled=!select.value; campo('nueva-prepa').disabled=false;
    }
    function cargarEdicion(r) {
        editando=r;
        // En edición el convenio conserva su asociación; no se exige seleccionar otra institución.
        formModo('nueva'); actualizarModoInstitucion(false);
        campo('institucion-id').value=identidadInstitucion(r);
        const asociados=gruposInstituciones().get(identidadInstitucion(r))||[];
        campo('nombre').readOnly=asociados.length>1;campo('siglas').readOnly=asociados.length>1;
        quitarPdfEdicion=false;quitarLogoEdicion=false;
        pdfAnterior=r.pdfBlob||null; logoAnterior=r.logoBlob||null;
        const d=typeof r.domicilio==='string'?{calle:r.domicilio}:r.domicilio||{}, p=r.prepa||{};
        const valores={categoria:r.categoria,alcaldia:r.alcaldia,nombre:r.institucion,siglas:r.siglas,tipo:r.titulo,folio:r.id,descripcion:r.descripcion,'fecha-documento':r.fechaDocumento,'fecha-firma':r.fechaFirma,'fecha-inicio':r.fechaInicio,'fecha-fin':r.fechaFin,calle:d.calle,numero:d.numero,colonia:d.colonia,cp:d.codigoPostal,ciudad:d.ciudad,municipio:['otros','estado-de-mexico'].includes(r.alcaldia)?d.alcaldia:'',observaciones:r.observaciones,'total-alumnos':r.totalInscritos};
        for(const tipo of ['director','orientador']) for(const k of ['nombre','correo','telefono']) valores[tipo+'-'+k]=p[tipo]?.[k];
        for(const [k,val] of Object.entries(valores)) asignarCampoEdicion(k,val);
        campo('tipo-beneficio').value=r.categoria==='beneficios'?tipoBeneficioDe(r):'';
        campo('beneficio-web').value=r.beneficioWeb||''; campo('beneficio-sucursales').value=r.beneficioSucursales||'';
        document.querySelectorAll('[name="beneficio-publico"]').forEach(el=>el.checked=(r.beneficiarios||[]).includes(el.value));
        const g=r.gubernamental||{};
        for(const k of ['tipo','ambito']) asignarCampoEdicion('gub-'+k,g[k]);
        for(const t of ['responsable','seguimiento']) for(const k of ['nombre','puesto','correo','telefono']) campo('gub-'+t+'-'+k).value=g[t]?.[k]||'';
        for(const k of GUB_ACT) {const a=g.actividades?.[k]||{}; campo('gub-actividad-'+k).checked=!!a.realizada; campo('gub-actividad-'+k+'-fecha').value=a.fecha||''; campo('gub-actividad-'+k+'-comentarios').value=a.comentarios||'';}
        campo('gub-otra-nombre').value=g.otraNombre||'';
        for(const k of GUB_NIV) campo('gub-'+k).value=g.inscritos?.[k]??'';
        document.querySelectorAll('[name="gub-otros"]').forEach(el=>el.checked=el.value===g.otros);
        document.querySelectorAll('[name="gub-adicionales"]').forEach(el=>el.checked=(g.adicionales||[]).includes(el.value));
        cargarIntRegistro(r);for(const k of ['tipo','ambito','pais'])asignarCampoEdicion('int-'+k,r.intercambio?.[k]||(k==='pais'?r.domicilio?.pais:''));
        const acad=r.academico||{};
        for(const k of ['tipo','ambito']) asignarCampoEdicion('acad-'+k,acad[k]);
        for(const t of ['responsable','seguimiento']) for(const k of ['nombre','puesto','correo','telefono']) campo('acad-'+t+'-'+k).value=acad[t]?.[k]||'';
        for(const k of ACAD_ACT){const a=acad.actividades?.[k]||{}; campo('acad-actividad-'+k).checked=!!a.realizada; campo('acad-actividad-'+k+'-fecha').value=a.fecha||''; campo('acad-actividad-'+k+'-comentarios').value=a.comentarios||'';}
        campo('acad-otra-nombre').value=acad.otraNombre||'';
        const emp=r.empresarial||{};
        for(const k of ['tipo','ambito']) asignarCampoEdicion('emp-'+k,emp[k]);
        for(const t of ['responsable','seguimiento']) for(const k of ['nombre','puesto','correo','telefono']) campo('emp-'+t+'-'+k).value=emp[t]?.[k]||'';
        for(const k of EMP_ACT) {const a=emp.actividades?.[k]||{}; campo('emp-actividad-'+k).checked=!!a.realizada; campo('emp-actividad-'+k+'-fecha').value=a.fecha||''; campo('emp-actividad-'+k+'-comentarios').value=a.comentarios||'';}
        campo('emp-otra-nombre').value=emp.otraNombre||'';
        for(const k of GUB_NIV) campo('emp-'+k).value=emp.inscritos?.[k]??'';
        document.querySelectorAll('[name="emp-otros"]').forEach(el=>el.checked=el.value===emp.otros);
        document.querySelectorAll('[name="emp-adicionales"]').forEach(el=>el.checked=(emp.adicionales||[]).includes(el.value));
        campo('emp-razon-social').value=emp.razonSocial||''; campo('emp-nombre-comercial').value=emp.nombreComercial||'';
        for(const k of ['nombre','correo','telefono','cargo','extension']) campo('contacto-'+k).value=r.contacto?.[k]||'';
        for(const k of camposLista) campo(k).value=valorLista(r[k]);
        campo('categoria').disabled=true;
        campo('duracion').value=r.vigenciaIndefinida?'indefinida':r.fechaFin && sumarAniosVigencia(r.fechaInicio||r.fechaFirma,r.duracion||1)===r.fechaFin?String(r.duracion||1):r.fechaFin?'personalizada':'1'; inicioAutomatico=r.fechaInicio===r.fechaFirma?r.fechaFirma:''; campo('indefinido').checked=!!r.vigenciaIndefinida; campo('pendiente').checked=r.pendienteFirma ?? ['pendiente-de-firma','pendiente'].includes(r.estatus);
        for(const n of ['entregaPlaca','entregaCarpeta','visitaUMP','futbolInterprepas']) document.querySelector(`#form-registro-convenio input[name="${n}"][value="${p.actividades?.[n]===true}"]`).checked=true;
        platicas=[...(p.platicas||[])]; campo('platica-nombre').value=''; campo('platica-fecha').value=''; campo('pdf').value=''; campo('logo').value='';
        pintarPlaticas(); archivos(); actualizar(); mensaje('');
        campo('guardar').textContent='Guardar cambios'; campo('modo-edicion').textContent='Editando: '+r.institucion;
    }
    function formModo(modo) { const radio=document.querySelector(`[name="modoInstitucion"][value="${modo}"]`); if(radio) radio.checked=true; }
    function actualizarModoInstitucion(copiar=false) {
        const select=campo('institucion-existente'); if(!select)return;
        const existente=document.querySelector('[name="modoInstitucion"]:checked')?.value==='existente';
        mostrar('registro-institucion-selector',existente); select.disabled=!existente; select.required=existente;
        const items=existente?gruposInstituciones().get(select.value):null;
        const c=items?representanteInstitucion(items):null;
        campo('institucion-id').value=c?identidadInstitucion(c):'';
        escribir('registro-institucion-resumen',c?`${c.institucion} · ${items.length} convenio(s) asociado(s)`: '');
        campo('nombre').readOnly=!!c;
        campo('siglas').readOnly=!!c;
        if(c && copiar) {
            campo('nombre').value=c.institucion; campo('siglas').value=c.siglas||'';
            // La oficina, categoría y vigencia pertenecen al convenio nuevo, no al anterior.
            const resumen=campo('institucion-resumen');
            const ul=document.createElement('ul');ul.className='registro-convenios-asociados';
            for(const otro of items){const li=document.createElement('li');li.textContent=nombreCategoria(otro.categoria)+' — '+nombreUbicacion(otro.ubicacion||otro.alcaldia);ul.append(li);}
            resumen.append(ul);
        } else if(!c&&copiar){campo('nombre').value='';campo('siglas').value='';}

    }
    function archivos() {
        const pdf=campo('pdf').files[0] || pdfAnterior, logo=campo('logo').files[0] || logoAnterior;
        const pdfCatalogo=!quitarPdfEdicion&&editando?.documentos?.[0];campo('pdf-info').hidden=!pdf&&!pdfCatalogo; campo('pdf-nombre').textContent=pdf?.name||pdfCatalogo?.nombre||'';
        if(logoPreview) URL.revokeObjectURL(logoPreview);
        logoPreview=logo ? URL.createObjectURL(logo) : '';
        const logoCatalogo=!quitarLogoEdicion&&editando?.logo?rutaSegura(editando.logo):'';
        campo('logo-preview').hidden=!logo&&!logoCatalogo;
        if(logo||logoCatalogo)campo('logo-imagen').src=logo?logoPreview:logoCatalogo;else campo('logo-imagen').removeAttribute('src');
    }
    /* FICHA EDITABLE DE PREPAS: utiliza el mismo almacén IndexedDB
       y las mismas funciones de incorporación, clasificación y reportes. */
    const fp = id => elemento('ficha-prepa-' + id);
    const formFicha = () => fp('form');
    const camposActividadFicha = ['entregaPlaca','entregaCarpeta','visitaUMP','futbolInterprepas'];
    const valorFicha = k => String(fp(k)?.value ?? '').trim();
    let fichaModo = 'consulta', fichaOriginal = null, fichaOrigen = 'registro';
    let fichaInstitucion = '', fichaNombreBloqueado = false, fichaSucio = false;
    let fichaPlaticas = [], fichaFechaAuto = '', fichaArchivosIniciales = {}, fichaOpcionTipo = null;
    let fichaGuardando = false;
    let fichaDireccionLibre = false, fichaDemoAlumnos = false;
    const camposDireccionFicha = ['calle','numero','colonia','cp','ciudad'];
    function textoDireccionFicha() {
        if (!camposDireccionFicha.some(k=>valorFicha(k))) return '';
        return [[valorFicha('calle'),valorFicha('numero')].filter(Boolean).join(' No. '),
            valorFicha('colonia')?'Col. '+valorFicha('colonia'):'',
            valorFicha('municipio')||nombreUbicacion(valorFicha('alcaldia')),
            valorFicha('cp')?'C.P. '+valorFicha('cp'):'',valorFicha('ciudad')].filter(Boolean).join(', ');
    }
    let fichaDBDisponible = false;
    function mensajeFicha(texto, tipo='') {
        const el = fp('mensaje');
        el.textContent = texto;
        el.className = tipo;
        el.hidden = !texto;
    }
    function ponerFicha(k, valor) {
        const el = fp(k);
        if (!el || el.type === 'file') return;
        if (el.type === 'checkbox') el.checked = !!valor;
        else el.value = valor ?? '';
    }
    function ponerTipoFicha(tipo) {
        if (fichaOpcionTipo) { fichaOpcionTipo.remove(); fichaOpcionTipo = null; }
        const el = fp('tipo');
        const t = tipo || '';
        if (t && !Array.from(el.options).some(o=>o.value===t)) {
            fichaOpcionTipo = new Option(t,t);
            el.add(fichaOpcionTipo);
        }
        el.value = t;
    }
    function fichaFechas() {
        const indef = fp('indefinido').checked;
        return {fechaFirma:valorFicha('fecha-firma'),fechaInicio:valorFicha('fecha-inicio'),
            fechaFin:indef?'':valorFicha('fecha-fin'),vigenciaIndefinida:indef,
            duracion:valorFicha('duracion'),pendienteFirma:fp('pendiente').checked,
            estatus:fp('pendiente').checked?'pendiente-de-firma':''};
    }
    function pintarEstadoFicha(estado) {
        const el = fp('estado');
        el.className = 'prepa-estado';
        el.dataset.estado = estado;
        el.setAttribute('aria-label','Estatus: '+(ESTADOS[estado]?.nombre||'Sin vigencia'));
        const estados=['vigente','vencido','indefinido'];
        if(!estados.includes(estado)) estados.push(estado);
        el.replaceChildren();
        for(const k of estados) {
            const option=document.createElement('span');
            option.className='ficha-estado-opcion '+k+(k===estado?' seleccionado':'');
            const icon=document.createElement('i');
            icon.className=k===estado?'fa-regular fa-circle-check':'fa-regular fa-circle';
            icon.setAttribute('aria-hidden','true');
            option.append(icon,document.createTextNode(' '+(ESTADOS[k]?.nombre||'Sin vigencia')));
            el.append(option);
        }
    }
    function actualizarFechasFicha(id='', recalcular=true) {
        if (id==='ficha-prepa-fecha-firma' &&
            (!valorFicha('fecha-inicio') || valorFicha('fecha-inicio') === fichaFechaAuto)) {
            ponerFicha('fecha-inicio',valorFicha('fecha-firma'));
            fichaFechaAuto = valorFicha('fecha-firma');
        }
        if (!valorFicha('fecha-inicio') && valorFicha('fecha-firma') && recalcular) {
            ponerFicha('fecha-inicio',valorFicha('fecha-firma'));
            fichaFechaAuto = valorFicha('fecha-firma');
        }
        if (id==='ficha-prepa-indefinido') ponerFicha('duracion',fp('indefinido').checked?'indefinida':'1');
        fp('indefinido').checked = valorFicha('duracion')==='indefinida';
        fp('fecha-fin').disabled = fp('indefinido').checked;
        fp('fecha-fin').readOnly = valorFicha('duracion')!=='personalizada';
        if (fp('indefinido').checked) ponerFicha('fecha-fin','');
        else if (recalcular && valorFicha('duracion')!=='personalizada')
            ponerFicha('fecha-fin',sumarAniosVigencia(valorFicha('fecha-inicio'),valorFicha('duracion')));
        const f=fichaFechas();
        fp('fecha-fin').setCustomValidity(f.fechaInicio && f.fechaFin && f.fechaFin<f.fechaInicio?'El vencimiento no puede ser anterior al inicio.':'');
        pintarEstadoFicha(obtenerEstado(fichaModo==='consulta' && fichaOriginal ? fichaOriginal : f));
    }
    function pintarUbicacionFicha() {
        const otra = ['otros','estado-de-mexico'].includes(valorFicha('alcaldia'));
        fp('ubicacion-adicional').hidden = !otra;
        fp('municipio').disabled = !otra;
    }
    function actualizarArchivosFicha() {
        const pdf=fp('pdf').files[0] || fichaArchivosIniciales.pdf;
        const logo=fp('logo').files[0] || fichaArchivosIniciales.logo;
        const info=[];
        if(pdf) info.push('PDF: '+pdf.name);
        else if(fichaOriginal?.documentos?.length) info.push('PDF: '+(fichaOriginal.documentos[0].nombre||'Documento registrado'));
        if(logo) info.push('Logo: '+logo.name);
        else if(fichaOriginal?.logo) info.push('Logo institucional registrado');
        fp('archivo-actual').textContent=info.join(' · ');
    }
    function pintarPlaticasFicha() {
        const cont=fp('lista-platicas');
        cont.replaceChildren();
        if(!fichaPlaticas.length) {
            const li=document.createElement('li');li.textContent='Sin pláticas registradas.';cont.append(li);
        }
        fichaPlaticas.forEach((p,i)=>{
            const li=document.createElement('li');
            li.textContent=typeof p==='string'?p:(p.nombre||p.titulo||'Plática')+(p.fecha?' — '+formatearFecha(p.fecha):'');
            if(fichaModo!=='consulta') {
                const b=document.createElement('button');b.type='button';b.className='btn btn-secundario';
                b.textContent='Quitar';b.onclick=()=>{fichaPlaticas.splice(i,1);fichaSucio=true;pintarPlaticasFicha();};
                li.append(b);
            }
            cont.append(li);
        });
    }
    function filasAlumnosFicha() { return Array.from(fp('tabla-alumnos').querySelectorAll('tr:not(.ficha-prepa-tabla-vacia)')); }
    function pintarColumnasFicha() {
        const tabla=fp('tabla-alumnos').closest('table');
        if(!tabla)return;
        const consulta=fichaModo==='consulta';
        for(const el of tabla.querySelectorAll('.ficha-prepa-col-nombre')) el.hidden=!fichaDemoAlumnos;
        for(const el of tabla.querySelectorAll('.ficha-prepa-col-cantidad')) el.hidden=fichaDemoAlumnos;
        for(const el of tabla.querySelectorAll('.ficha-prepa-col-acciones')) el.hidden=consulta;
        filasAlumnosFicha().forEach((tr,i)=>{
            const label=tr.querySelector('[data-campo="nombreDemostrativo"]');
            if(label)label.textContent=fichaDemoAlumnos?'Alumno demostrativo '+String(i+1).padStart(2,'0'):'';
        });
        const vacia=tabla.querySelector('.ficha-prepa-tabla-vacia td');
        if(vacia)vacia.colSpan=consulta?3:4;
        fp('privacidad-alumnos').textContent=fichaDemoAlumnos
            ?'Los nombres son etiquetas ficticias. No captures nombres reales ni matrículas.'
            :'Registra cantidades por programa y periodo, sin nombres ni matrículas. También puedes capturar únicamente el total.';
    }
    function pintarVacioFicha() {
        const tbody=fp('tabla-alumnos');
        const vacia=tbody.querySelector('.ficha-prepa-tabla-vacia');
        if(filasAlumnosFicha().length) { vacia?.remove();return; }
        if(!vacia) {
            const tr=document.createElement('tr');tr.className='ficha-prepa-tabla-vacia';
            const td=document.createElement('td');td.colSpan=4;td.textContent='Sin desglose registrado.';
            tr.append(td);tbody.append(tr);
        }
        pintarColumnasFicha();
    }
    function leerDesgloseFicha() {
        return filasAlumnosFicha().map(tr=>Object.fromEntries(['programa','periodo','cantidad'].map(k=>[k,tr.querySelector('[data-campo="'+k+'"]').value.trim()])));
    }
    function totalDesgloseFicha(registros) {
        return registros.reduce((total,r)=>total+(Number.isSafeInteger(Number(r.cantidad))&&Number(r.cantidad)>=0?Number(r.cantidad):0),0);
    }
    function actualizarTotalFicha() {
        const rows=leerDesgloseFicha();
        fp('total-alumnos').readOnly=rows.length>0;
        if(rows.length) ponerFicha('total-alumnos',totalDesgloseFicha(rows));
    }
    function agregarFilaFicha(r={}, recalcular=true) {
        fp('tabla-alumnos').querySelector('.ficha-prepa-tabla-vacia')?.remove();
        const fragment=fp('plantilla-alumno').content.cloneNode(true);
        const tr=fragment.querySelector('tr');
        for(const k of ['programa','periodo','cantidad']) {
            const e=tr.querySelector('[data-campo="'+k+'"]');
            e.value=k==='cantidad'&&fichaDemoAlumnos?1:r[k]??'';
            if(k==='cantidad') e.required=true;
        }
        const remove=tr.querySelector('.ficha-prepa-quitar-alumno');
        remove.hidden=fichaModo==='consulta';
        remove.onclick=()=>{
            tr.remove();pintarVacioFicha();pintarColumnasFicha();
            if(!filasAlumnosFicha().length) ponerFicha('total-alumnos',0);
            actualizarTotalFicha();fichaSucio=true;
        };
        fp('tabla-alumnos').append(fragment);
        pintarColumnasFicha();
        if(recalcular) actualizarTotalFicha();
        return tr;
    }
    function configurarModoFicha(modo) {
        fichaModo=modo;
        const consulta=modo==='consulta';
        formFicha().dataset.modo=modo;
        fp('captura').disabled=consulta;
        fp('regresar').disabled=false;
        fp('nueva').hidden=true;
        fp('nueva').disabled=!fichaDBDisponible;
        fp('editar').hidden=!esPrepaEditable(fichaOriginal);
        fp('editar').disabled=!fichaDBDisponible || !consulta || !esPrepaEditable(fichaOriginal);
        fp('guardar').hidden=false;
        fp('guardar').disabled=consulta || fichaGuardando || !fichaDBDisponible;
        fp('cancelar').hidden=consulta;
        fp('cancelar').disabled=consulta || fichaGuardando;
        fp('platica-captura').hidden=consulta;fp('agregar-platica').hidden=consulta;fp('agregar-platica').disabled=consulta;
        fp('agregar-alumnos').hidden=consulta;fp('agregar-alumnos').disabled=consulta;
        fp('nombre').readOnly=fichaNombreBloqueado;
        fp('siglas').readOnly=fichaNombreBloqueado;
        fp('ver-pdf').hidden=!fichaOriginal?.documentos?.length;
        fp('ver-pdf').disabled=fp('ver-pdf').hidden;
        fp('subtitulo').textContent=consulta?'Detalle de la preparatoria':modo==='edicion'?'Edita los datos y guarda los cambios':'Nueva ficha · registro de convenio';
        const icon=document.createElement('i');icon.className='fa-solid fa-floppy-disk';icon.setAttribute('aria-hidden','true');
        fp('guardar').replaceChildren(icon,document.createTextNode(modo==='nuevo'?' Registrar convenio':' Guardar cambios'));
        for(const tr of filasAlumnosFicha()) tr.querySelector('.ficha-prepa-quitar-alumno').hidden=consulta;
        pintarColumnasFicha();pintarPlaticasFicha();pintarUbicacionFicha();actualizarTotalFicha();
        actualizarFechasFicha('',!consulta);actualizarArchivosFicha();
        const nota=fp('nota');
        nota.textContent=consulta
            ? fichaOriginal?.registroLocal?'Registro de prueba guardado en este navegador.':fichaOriginal?.demostracion?'Ficha demostrativa de consulta. Los datos son ficticios.':'Ficha del catálogo. Editar crea una versión local de prueba sin modificar el archivo original.'
            : 'Utiliza únicamente datos ficticios. Los cambios y archivos se guardan en este navegador; no se publican en GitHub.';
    }
    function limpiarFicha() {
        formFicha().reset();
        if(fichaOpcionTipo){fichaOpcionTipo.remove();fichaOpcionTipo=null;}
        fichaDireccionLibre=false;fichaDemoAlumnos=false;
        fp('tabla-alumnos').replaceChildren();pintarVacioFicha();
        fichaPlaticas=[];fichaFechaAuto='';fichaArchivosIniciales={};
        fichaOriginal=null;fichaInstitucion='';fichaNombreBloqueado=false;
        fichaSucio=false;mensajeFicha('');
        fp('pdf').value='';fp('logo').value='';
        for(const e of formFicha().querySelectorAll('details')) e.open=true;
    }
    function poblarFicha(c, raw=null) {
        limpiarFicha();
        fichaOriginal=raw||c;
        const d=c.domicilio||{}, p=generarDatosPrepa(c);
        fichaDemoAlumnos=esPrepaEjemplo(c);
        fichaInstitucion=identidadInstitucion(c);
        fichaNombreBloqueado=(gruposInstituciones().get(fichaInstitucion)||[]).length>1;
        const ubicacion=c.ubicacion||ubicacionClave(c.alcaldia);
        const datos={nombre:c.institucion,siglas:c.siglas,folio:c.id,alcaldia:ubicacion,
            'institucion-id':fichaInstitucion,'convenio-id':c.id,descripcion:c.descripcion,
            'fecha-documento':c.fechaDocumento,'fecha-firma':c.fechaFirma,'fecha-inicio':c.fechaInicio,
            'fecha-fin':c.fechaFin,calle:d.calle,numero:d.numero,colonia:d.colonia,cp:d.codigoPostal,
            ciudad:d.ciudad,municipio:['otros','estado-de-mexico'].includes(ubicacion)?d.alcaldia:'',
            observaciones:c.observaciones,'total-alumnos':c.totalInscritos};
        for(const t of ['director','orientador']) for(const k of ['nombre','correo','telefono']) datos[t+'-'+k]=p[t]?.[k];
        for(const [k,v] of Object.entries(datos)) ponerFicha(k,v);
        fichaDireccionLibre=!!d.texto||typeof d==='string';
        ponerFicha('domicilio-texto',d.texto||(typeof d==='string'?d:textoDireccionFicha()));
        ponerTipoFicha(c.titulo);
        const dur=c.vigenciaIndefinida?'indefinida':c.fechaFin && sumarAniosVigencia(c.fechaInicio||c.fechaFirma,c.duracion||1)===c.fechaFin ? String(c.duracion||1) : c.fechaFin?'personalizada':String(c.duracion||'1');
        ponerFicha('duracion',Array.from(fp('duracion').options).some(o=>o.value===dur)?dur:'personalizada');
        ponerFicha('indefinido',c.vigenciaIndefinida);
        ponerFicha('pendiente',c.pendienteFirma??(c.formalizado===false||['pendiente-de-firma','en-tramite'].includes(clave(c.estatus))));
        fichaFechaAuto=c.fechaInicio===c.fechaFirma?c.fechaFirma:'';
        for(const n of camposActividadFicha) {
            const a=p.actividades?.[n];
            const radio=formFicha().querySelector('[data-registro-name="'+n+'"][value="'+(a===true||a?.realizada===true)+'"]');
            if(radio) radio.checked=true;
        }
        fichaPlaticas=lista(p.platicas).map(x=>typeof x==='string'?x:{...x});
        let desglose=lista(c.prepa?.desgloseAlumnos);
        if(!desglose.length && fichaDemoAlumnos && !c.registroLocal) {
            desglose=lista(p.alumnos).map(a=>({programa:a.programa,periodo:a.periodo,cantidad:1}));
        }
        if(desglose.some(r=>Number(r.cantidad)!==1))fichaDemoAlumnos=false;
        for(const r of desglose) agregarFilaFicha(r,false);
        fichaArchivosIniciales={pdf:raw?.pdfBlob||null,logo:raw?.logoBlob||null};
    }
    function abrirConsultaFicha(c) {
        fichaOrigen=seccionAnterior==='ficha-prepa'?'convenios':seccionAnterior||'convenios';
        poblarFicha(c);configurarModoFicha('consulta');cambiarSeccion('ficha-prepa');
    }
    function abrirNuevaFicha() {
        if(!fichaDBDisponible){mensaje('Espera a que se habilite el almacenamiento local.','error');return;}
        const existente=document.querySelector('[name="modoInstitucion"]:checked')?.value==='existente';
        const asociado=existente?gruposInstituciones().get(v('institucion-id')):null;
        if(existente&&!asociado){mensaje('Selecciona una institución existente.','error');campo('institucion-existente').focus();return;}
        limpiarFicha();fichaOrigen='registro';
        fichaInstitucion=asociado?v('institucion-id'):'';
        fichaNombreBloqueado=!!asociado;
        const campos=formFicha().querySelectorAll('[data-registro-id]');
        for(const el of campos) {
            const origen=elemento(el.dataset.registroId);
            if(!origen||el.type==='file'||!el.id)continue;
            if(el.type==='checkbox')el.checked=origen.checked;else el.value=origen.value;
        }
        ponerTipoFicha(v('tipo')||'Convenio de colaboración');
        ponerFicha('folio',nuevoFolioFicha());
        ponerFicha('convenio-id','');
        if(asociado) {
            const rep=representanteInstitucion(asociado);
            ponerFicha('nombre',rep.institucion);ponerFicha('siglas',rep.siglas);
            // El domicilio de la nueva ficha corresponde a la alcaldía seleccionada.
        }
        if(!fichaDireccionLibre)ponerFicha('domicilio-texto',textoDireccionFicha());
        fichaArchivosIniciales={pdf:campo('pdf').files[0]||null,logo:campo('logo').files[0]||null};
        fichaPlaticas=[...platicas];
        for(const n of camposActividadFicha) {
            const res=document.querySelector('#form-registro-convenio input[name="'+n+'"]:checked')?.value||'false';
            const radio=formFicha().querySelector('[data-registro-name="'+n+'"][value="'+res+'"]'); if(radio)radio.checked=true;
        }
        fichaFechaAuto=valorFicha('fecha-inicio')===valorFicha('fecha-firma')?valorFicha('fecha-firma'):'';
        convenioSeleccionado=null;seccionAnterior='registro';
        configurarModoFicha('nuevo');cambiarSeccion('ficha-prepa');
        fp('nombre').focus();
    }
    const nuevoFolioFicha=()=> 'LOCAL-'+(crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''));
    async function abrirEdicionFicha(id, origen) {
        if(fichaGuardando)return;
        try {
            await asegurarDB();
            let r=(await leer()).find(x=>String(x.id)===String(id)&&categoriaClave(x.categoria)==='prepas-semillero');
            const c=convenios.find(x=>String(x.id)===String(id))||(r?normalizarConvenio(r):null);
            if(!esPrepaEditable(c))throw Error('No se encontró la preparatoria seleccionada.');
            if(!r && !c.registroLocal) r=copiaEditableConvenio(c);
            if(!r)throw Error('No se encontró el registro local de este convenio.');
            fichaOrigen=origen||seccionAnterior||'convenios';
            convenioSeleccionado=c;seccionAnterior=fichaOrigen;
            poblarFicha(c,r);configurarModoFicha('edicion');cambiarSeccion('ficha-prepa');
        } catch(e) { if(seccionActual==='ficha-prepa')mensajeFicha(e.message,'error');else if(seccionActual==='registro')mensaje(e.message,'error');else mostrarMensaje(e.message,'error'); }
    }
    function salirFicha(cancelar=false) {
        if(fichaGuardando)return;
        if(fichaSucio && !window.confirm('¿Salir sin guardar los cambios de esta ficha?'))return;
        fichaSucio=false;
        if(cancelar && fichaModo==='edicion' && fichaOriginal) {
            const c=convenios.find(x=>x.id===fichaOriginal.id);
            if(c){abrirConsultaFicha(c);return;}
        }
        const origen=fichaOrigen==='ficha-prepa'?'registro':fichaOrigen;
        convenioSeleccionado=null;
        cambiarSeccion(elemento(origen)?origen:'registro');
    }
    function validarFicha() {
        const form=formFicha();
        actualizarFechasFicha();
        if(!valorFicha('nombre')||!UBICACIONES[valorFicha('alcaldia')]||valorFicha('alcaldia')==='todos') {
            if(!valorFicha('nombre'))fp('nombre').focus();
            else {fp('alcaldia').closest('details').open=true;fp('alcaldia').focus();}
            mensajeFicha('Completa el nombre y la alcaldía de la preparatoria.','error');return false;
        }
        if(!valorFicha('tipo')) {fp('tipo').closest('details').open=true;mensajeFicha('Selecciona el tipo de documento.','error');fp('tipo').focus();return false;}
        const detalle=leerDesgloseFicha();
        if(detalle.some(r=>!r.programa||!r.periodo||r.cantidad===''||!Number.isSafeInteger(Number(r.cantidad))||Number(r.cantidad)<0)) {
            mensajeFicha('Completa programa, periodo y cantidad de cada fila o elimina la fila incompleta.','error');return false;
        }
        if(!Number.isSafeInteger(totalDesgloseFicha(detalle))){mensajeFicha('El total de alumnos es demasiado grande.','error');return false;}
        if(valorFicha('total-alumnos')!==''&&(!Number.isSafeInteger(Number(valorFicha('total-alumnos')))||Number(valorFicha('total-alumnos'))<0)){mensajeFicha('El total de alumnos debe ser un número entero no negativo.','error');return false;}
        if(valorFicha('platica-nombre')||valorFicha('platica-fecha')){mensajeFicha('Agrega la plática pendiente antes de guardar, o limpia esos dos campos.','error');return false;}
        const invalido=[...form.elements].find(el=>el.willValidate&&!el.validity.valid);
        if(invalido){const d=invalido.closest('details');if(d)d.open=true;invalido.reportValidity();mensajeFicha('Revisa los campos indicados antes de guardar.','error');return false;}
        const f=fichaFechas();
        if(f.fechaInicio&&f.fechaFin&&f.fechaFin<f.fechaInicio){mensajeFicha('El vencimiento no puede ser anterior al inicio.','error');return false;}
        return true;
    }
    async function guardarFicha(evento) {
        evento.preventDefault();
        if(fichaModo==='consulta'||fichaGuardando||!fichaDBDisponible||!validarFicha())return;
        const pdf=fp('pdf').files[0]||fichaArchivosIniciales.pdf||null;
        let logo=fp('logo').files[0]||fichaArchivosIniciales.logo||null;
        if(pdf&&(!/\.pdf$/i.test(pdf.name)||pdf.size>20*1024*1024)){mensajeFicha('Selecciona un PDF de hasta 20 MB.','error');fp('pdf').closest('details').open=true;return;}
        if(logo&&(!['image/jpeg','image/png'].includes(logo.type)||logo.size>5*1024*1024)){mensajeFicha('Selecciona un logo JPG o PNG de hasta 5 MB.','error');fp('logo').closest('details').open=true;return;}
        const anterior=fichaModo==='edicion'?fichaOriginal:null, origen=fichaOrigen;
        const asociado=fichaInstitucion?gruposInstituciones().get(fichaInstitucion):null;
        const rep=asociado?representanteInstitucion(asociado):null;
        const alcaldia=valorFicha('alcaldia');
        const contacto=t=>({nombre:valorFicha(t+'-nombre'),correo:valorFicha(t+'-correo'),telefono:valorFicha(t+'-telefono')});
        const desglose=leerDesgloseFicha().map(r=>({...r,cantidad:Number(r.cantidad)}));
        const registro={...(anterior||{}),id:anterior?.id||valorFicha('folio')||nuevoFolioFicha(),
            institucion:fichaNombreBloqueado&&rep?rep.institucion:valorFicha('nombre'),
            siglas:fichaNombreBloqueado&&rep?rep.siglas||'':valorFicha('siglas'),titulo:valorFicha('tipo'),
            categoria:'prepas-semillero',alcaldia,ubicacion:alcaldia,
            institucionId:fichaInstitucion||'INST-'+clave(valorFicha('nombre')),
            descripcion:valorFicha('descripcion'),fechaDocumento:valorFicha('fecha-documento'),...fichaFechas(),
            demostracion:true,registroLocal:true,publicado:anterior?.publicado??true,activo:anterior?.activo??true,visibilidad:anterior?.visibilidad||'publico',
            domicilio:{...(typeof anterior?.domicilio==='object'?anterior.domicilio:{}),texto:fichaDireccionLibre?valorFicha('domicilio-texto'):'',calle:valorFicha('calle'),numero:valorFicha('numero'),
                colonia:valorFicha('colonia'),codigoPostal:valorFicha('cp'),ciudad:valorFicha('ciudad'),
                alcaldia:['otros','estado-de-mexico'].includes(alcaldia)&&valorFicha('municipio')?valorFicha('municipio'):nombreUbicacion(alcaldia)},
            contacto:anterior?.contacto||{},beneficios:anterior?.beneficios||[],requisitos:anterior?.requisitos||[],
            renovacion:anterior?.renovacion||[],beneficiarios:anterior?.beneficiarios||[],
            observaciones:valorFicha('observaciones'),documentos:pdf?[]:anterior?.documentos||[],
            actualizacion:sumarDias(fechaHoy(),0),pdfBlob:pdf,logoBlob:logo,
            prepa:{...(anterior?.prepa||{}),director:contacto('director'),orientador:contacto('orientador'),
                platicas:fichaPlaticas.map(p=>typeof p==='string'?p:{...p}),
                actividades:Object.fromEntries(camposActividadFicha.map(n=>[n,formFicha().querySelector('[data-registro-name="'+n+'"]:checked')?.value==='true'])),
                desgloseAlumnos:desglose},
            totalInscritos:valorFicha('total-alumnos')===''?null:Number(valorFicha('total-alumnos'))};
        fichaGuardando=true;fp('guardar').disabled=true;fp('cancelar').disabled=true;
        fp('regresar').disabled=true;fp('nueva').disabled=true;fp('captura').disabled=true;
        mensajeFicha('Guardando ficha…');
        let guardado=false;
        try {
            await asegurarDB();
            if(!logo&&!anterior&&asociado) {
                const fuente=asociado.find(c=>c.logo);
                if(fuente?.registroLocal) {
                    const r=(await leer()).find(x=>x.id===fuente.id);
                    registro.logoBlob=r?.logoBlob||null;registro.logo=r?.logo||'';
                } else registro.logo=fuente?.logo||'';
            }
            await guardar(registro);guardado=true;incorporar(registro);
            fichaSucio=false;
            if(origen==='registro') elemento('form-registro-convenio').reset();
            const c=convenios.find(x=>x.id===registro.id);
            convenioSeleccionado=c;seccionAnterior=origen;
            abrirConsultaFicha(c);
            mensajeFicha('Ficha guardada correctamente en este navegador.','exito');
            if(!anterior){const otro=document.createElement('button');otro.type='button';otro.className='btn btn-secundario';otro.textContent='Registrar otro convenio de esta institución';otro.onclick=()=>prepararOtroConvenio(registro.institucionId);fp('mensaje').append(document.createTextNode(' '),otro);}

            refrescar();
            await actualizarSelector();
        } catch(e) {
            console.error('Ficha Prepas:',e);
            mensajeFicha(guardado?'La ficha se guardó, pero no se pudo actualizar la vista. Abre de nuevo la consulta.':'No fue posible guardar la ficha. Revisa el almacenamiento del navegador.','error');
        } finally {
            fichaGuardando=false;
            if(seccionActual==='ficha-prepa')configurarModoFicha(fichaModo);
        }
    }
    /* Ficha gubernamental: consulta y edición directa sobre el mismo convenio. */
    let gubOriginal=null,gubBase=null,gubEditando=false,gubGuardando=false,gubSucio=false,gubOrigen='convenios';
    const gf=k=>elemento('gub-'+k);
    const gform=()=>gf('form');
    const gv=k=>gf(k).value.trim();
    const gcheck=k=>gf(k).checked;
    const gfields=()=>Array.from(gform().querySelectorAll('input,select,textarea'));
    const gSnapshot=()=>Object.fromEntries(gfields().filter(e=>e.id&&e.type!=='file').map(e=>[e.id,e.type==='checkbox'||e.type==='radio'?e.checked:e.value]));
    const gCambio=k=>gubBase?.['gub-'+k]!==gSnapshot()['gub-'+k];
    const gOtros=()=>gcheck('otros-si')?'si':gcheck('otros-no')?'no':'';
    const gAdicionales=()=>Array.from(gform().querySelectorAll('[name="ficha-gub-adicionales"]:checked')).map(el=>el.value);
    function gMensaje(texto,tipo='') {
        const e=gf('mensaje');e.textContent=texto;e.className=tipo;e.hidden=!texto;
    }
    function gPoner(k,val) {
        const e=gf(k), s=String(val??'');
        if(e.tagName==='SELECT'&&s&&!Array.from(e.options).some(o=>o.value===s))e.add(new Option(s,s));
        if(e.type==='checkbox'||e.type==='radio')e.checked=!!val;
        else e.value=s;
    }
    function gFecha(x) {const f=convertirFecha(x);return f?sumarDias(f,0):'';}
    function gFechas() {
        const o=gubOriginal||{}, nuevaFirma=gv('firma'), nuevoInicio=gv('fecha-inicio'), indef=gcheck('indefinido');
        const fin=indef?'':gv('vencimiento');
        const f={...o,fechaFirma:nuevaFirma,fechaInicio:nuevoInicio||nuevaFirma,fechaFin:fin,vigenciaIndefinida:indef,pendienteFirma:gcheck('pendiente')};
        if(gCambio('pendiente')){f.formalizado=!f.pendienteFirma;f.estatus=f.pendienteFirma?'pendiente-de-firma':'';}
        return f;
    }
    function gActualizar() {
        const indef=gcheck('indefinido'), otros=gOtros();
        gf('vencimiento').disabled=!gubEditando||gubGuardando||indef;
        gf('municipio-fila').hidden=!['otros','estado-de-mexico'].includes(gv('alcaldia'));
        gform().querySelectorAll('[name="ficha-gub-adicionales"]').forEach(e=>e.disabled=!gubEditando||gubGuardando||otros!=='si');
        gf('otros-lista').classList.toggle('gub-adicionales-inactivos',otros!=='si');
        const nums=GUB_NIV.map(k=>gv(k));
        gf('total-inscritos').textContent=nums.every(x=>x==='')?'—':String(nums.reduce((a,x)=>a+(Number(x)||0),0));
        gf('estado').innerHTML=generarEstado(gubEditando?gFechas():gubOriginal);
        gf('otra-fila').hidden=!gubEditando&&!gcheck('actividad-otra-estado')&&!gv('otra-nombre');
    }
    function gConfigurar(edicion) {
        gubEditando=edicion;
        const section=elemento('detalle-gubernamental');
        section.classList.toggle('gub-editando',edicion);
        const bloqueado=(gruposInstituciones().get(identidadInstitucion(gubOriginal))||[]).length>1;
        for(const e of gfields())e.disabled=!edicion||gubGuardando;
        gf('institucion').readOnly=bloqueado;gf('siglas').readOnly=bloqueado;
        gf('folio').readOnly=true;
        gf('editar').disabled=edicion||gubGuardando;gf('guardar').disabled=!edicion||gubGuardando;
        gf('regresar').disabled=gubGuardando;gf('cancelar').disabled=gubGuardando;
        gf('cancelar').hidden=!edicion;
        gf('modo').hidden=!edicion;
        gf('modo').textContent=edicion?'Modo edición: modifica los cuadros y presiona Guardar cambios. Los cambios se guardan únicamente en este navegador.':'';
        gActualizar();
    }
    function poblarGub(c,r=null) {
        gubOriginal=r||c;gubSucio=false;gubBase=null;
        const g=c.gubernamental||{}, d=c.domicilio||{};
        gf('alcaldia').replaceChildren(new Option('Seleccionar',''),...Object.entries(UBICACIONES).filter(([k])=>k!=='todos').map(([k,l])=>new Option(l,k)));
        // No conservar opciones importadas de otra institución.
        Array.from(gf('tipo').options).filter(e=>e.dataset.importada).forEach(e=>e.remove());
        if(g.tipo&&!Array.from(gf('tipo').options).some(e=>e.value===g.tipo)){const opt=new Option(g.tipo,g.tipo);opt.dataset.importada='1';gf('tipo').add(opt);}
        const ubic=c.ubicacion||ubicacionClave(c.alcaldia);
        const datos={institucion:c.institucion,firma:gFecha(c.fechaFirma),vencimiento:gFecha(c.fechaFin),indefinido:c.vigenciaIndefinida&&!c.fechaFin,
            tipo:g.tipo,ambito:g.ambito,descripcion:c.descripcion,direccion:typeof d==='string'?d:d.texto||[d.calle,d.numero].filter(Boolean).join(' '),colonia:d.colonia,cp:d.codigoPostal,
            alcaldia:ubic,ciudad:d.ciudad,municipio:['otros','estado-de-mexico'].includes(ubic)?d.alcaldia:'',
            siglas:c.siglas,'documento-titulo':c.titulo,'fecha-documento':gFecha(c.fechaDocumento),'fecha-inicio':gFecha(c.fechaInicio||c.fechaFirma),folio:c.id,observaciones:c.observaciones,
            pendiente:c.pendienteFirma===true||c.formalizado===false||(c.pendienteFirma==null&&['pendiente-de-firma','en-tramite'].includes(clave(c.estatus)))||(c.pendienteFirma==null&&!c.fechaFirma&&clave(c.estatus)==='pendiente'),
            'otra-nombre':g.otraNombre,'otros-si':g.otros==='si','otros-no':g.otros==='no'};
        for(const t of ['responsable','seguimiento'])for(const k of ['nombre','puesto','correo','telefono'])datos[t+'-'+k]=g[t]?.[k]??(t==='seguimiento'?c.contacto?.[k==='puesto'?'cargo':k]:undefined);
        for(const k of GUB_ACT){const a=g.actividades?.[k]||{};datos['actividad-'+k+'-estado']=!!a.realizada;datos['actividad-'+k+'-fecha']=gFecha(a.fecha);datos['actividad-'+k+'-comentarios']=a.comentarios;}
        for(const k of GUB_NIV)datos[k]=g.inscritos?.[k];
        for(const k of camposLista)datos[k]=valorLista(c[k]);
        for(const [k,val] of Object.entries(datos))gPoner(k,val);
        const adicionales=[...new Set(['practicas-profesionales','bolsa-de-trabajo','academico','servicio-social','intercambio',...lista(g.adicionales)])];
        gf('otros-lista').replaceChildren();
        adicionales.forEach((k,i)=>{
            const l=document.createElement('label'), e=document.createElement('input');
            e.type='checkbox';e.id='gub-adicional-'+i;e.name='ficha-gub-adicionales';e.value=k;e.checked=lista(g.adicionales).includes(k);
            l.append(e,document.createTextNode(' '+(k==='academico'?'Colaboración académica':CATEGORIAS[k]?nombreCategoria(k):k)));
            gf('otros-lista').append(l);
        });
        gf('pdf').value='';gf('logo').value='';gf('quitar-pdf').checked=false;gf('quitar-logo').checked=false;
        gf('ver-pdf').disabled=!c.documentos?.length;
        gf('aviso-demostracion').hidden=!c.demostracion;
        gf('ajustes').open=true;
        gubBase=gSnapshot();gMensaje('');
    }
    function abrirConsultaGub(c) {
        gubOrigen=seccionAnterior==='detalle-gubernamental'?'convenios':seccionAnterior||'convenios';
        convenioSeleccionado=c;poblarGub(c);gConfigurar(false);cambiarSeccion('detalle-gubernamental');
    }
    abrirDetalleGubernamental=abrirConsultaGub;
    async function abrirEdicionGub(c,origen){
        if(gubGuardando||abriendoEdicion)return;
        abriendoEdicion=true;
        try{
            await asegurarDB();
            const raw=(await leer()).find(x=>String(x.id)===String(c.id)&&categoriaClave(x.categoria)==='gubernamentales');
            if(!raw&&c.registroLocal)throw Error('No se encontró el registro local.');
            const r=raw?{...normalizarConvenio(raw),...raw,categoria:c.categoria,alcaldia:c.ubicacion}:copiaEditableConvenio(c);
            gubOrigen=origen==='detalle-gubernamental'?gubOrigen:origen||'convenios';
            convenioSeleccionado=c;seccionAnterior=gubOrigen;
            poblarGub(c,r);gConfigurar(true);cambiarSeccion('detalle-gubernamental');gf('institucion').focus();
        }catch(e){console.error(e);mostrarMensaje('No se pudo abrir la edición gubernamental.','error');}
        finally{abriendoEdicion=false;}
    }
    function salirGub(cancelar=false) {
        if(gubGuardando)return;
        if(gubSucio&&!window.confirm('¿Salir sin guardar los cambios de este convenio?'))return;
        gubSucio=false;
        if(cancelar&&convenioSeleccionado){poblarGub(convenioSeleccionado);gConfigurar(false);return;}
        gubEditando=false;convenioSeleccionado=null;cambiarSeccion(elemento(gubOrigen)?gubOrigen:'convenios');
    }
    function construirRegistroGub() {
        const o=gubOriginal, g=o.gubernamental||{}, base=gubBase, actual=gSnapshot();
        const cambio=k=>base['gub-'+k]!==actual['gub-'+k];
        const registro={...o,categoria:'gubernamentales',alcaldia:gv('alcaldia'),ubicacion:gv('alcaldia'),
            institucionId:identidadInstitucion(o),demostracion:true,registroLocal:true,actualizacion:sumarDias(fechaHoy(),0)};
        const basicos={institucion:'institucion',siglas:'siglas',titulo:'documento-titulo',descripcion:'descripcion',fechaDocumento:'fecha-documento',observaciones:'observaciones'};
        for(const [prop,campo] of Object.entries(basicos))if(cambio(campo))registro[prop]=gv(campo);
        if(['firma','fecha-inicio','vencimiento','indefinido','pendiente'].some(cambio)) {
            const f=gFechas();
            for(const k of ['fechaFirma','fechaInicio','fechaFin','vigenciaIndefinida','pendienteFirma','formalizado','estatus'])if(Object.hasOwn(f,k))registro[k]=f[k];
            registro.fechaVencimiento=f.fechaFin;registro.duracion=f.vigenciaIndefinida?'indefinida':'personalizada';
        }
        if(['direccion','colonia','cp','alcaldia','ciudad','municipio'].some(cambio)){
            const d=typeof o.domicilio==='string'?{calle:o.domicilio}:{...(o.domicilio||{})};
            if(cambio('direccion')){d.calle=gv('direccion');d.numero='';d.texto='';}
            if(cambio('colonia'))d.colonia=gv('colonia');if(cambio('cp'))d.codigoPostal=gv('cp');if(cambio('ciudad'))d.ciudad=gv('ciudad');
            if(cambio('alcaldia')||cambio('municipio'))d.alcaldia=['otros','estado-de-mexico'].includes(registro.alcaldia)&&gv('municipio')?gv('municipio'):nombreUbicacion(registro.alcaldia);
            registro.domicilio=d;
        }
        const nuevo={...g};
        for(const k of ['tipo','ambito','otra-nombre'])if(cambio(k))nuevo[k==='otra-nombre'?'otraNombre':k]=gv(k);
        for(const t of ['responsable','seguimiento']) {
            const ks=['nombre','puesto','correo','telefono'];
            if(ks.some(k=>cambio(t+'-'+k)))nuevo[t]={...(g[t]||{}),...Object.fromEntries(ks.map(k=>[k,gv(t+'-'+k)]))};
        }
        nuevo.actividades={...(g.actividades||{})};
        for(const k of GUB_ACT){
            const pre='actividad-'+k+'-';
            if(['estado','fecha','comentarios'].some(s=>cambio(pre+s)))nuevo.actividades[k]={...(g.actividades?.[k]||{}),realizada:gcheck(pre+'estado'),fecha:gv(pre+'fecha'),comentarios:gv(pre+'comentarios')};
        }
        nuevo.inscritos={...(g.inscritos||{})};
        for(const k of GUB_NIV)if(cambio(k))nuevo.inscritos[k]=gv(k)===''?null:Number(gv(k));
        if(cambio('otros-si')||cambio('otros-no')||Object.keys(actual).some(k=>k.startsWith('gub-adicional-')&&actual[k]!==base[k])){nuevo.otros=gOtros();nuevo.adicionales=gOtros()==='si'?gAdicionales():[];}
        registro.gubernamental=nuevo;
        for(const k of camposLista)if(cambio(k))registro[k]=gv(k).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
        const pdf=gf('pdf').files[0]||(!gcheck('quitar-pdf')?o.pdfBlob:null)||null,logo=gf('logo').files[0]||(!gcheck('quitar-logo')?o.logoBlob:null)||null;
        registro.pdfBlob=pdf;registro.logoBlob=logo;
        registro.documentos=pdf||gcheck('quitar-pdf')?[]:o.documentos||[];
        registro.logo=gcheck('quitar-logo')?'':o.logo||'';
        return registro;
    }
    function validarGub(){
        const f=gFechas();
        if(!gv('institucion')||!UBICACIONES[gv('alcaldia')]||gv('alcaldia')==='todos'){gMensaje('Completa el nombre de la institución y la alcaldía.','error');return false;}
        if(f.fechaInicio&&f.fechaFin&&f.fechaFin<f.fechaInicio){gMensaje('El vencimiento no puede ser anterior al inicio.','error');gf('vencimiento').focus();return false;}
        if(GUB_NIV.some(k=>gv(k)!==''&&(!Number.isSafeInteger(Number(gv(k)))||Number(gv(k))<0))||!Number.isSafeInteger(GUB_NIV.reduce((a,k)=>a+(Number(gv(k))||0),0))){gMensaje('Las cantidades de inscritos deben ser números enteros no negativos.','error');return false;}
        const invalido=gfields().find(e=>e.willValidate&&!e.validity.valid&&(e.required||e.type==='number'||e.type==='file'||gCambio(e.id.replace(/^gub-/,''))));
        if(invalido){const d=invalido.closest('details');if(d)d.open=true;invalido.reportValidity();gMensaje('Revisa los campos indicados antes de guardar.','error');return false;}
        const pdf=gf('pdf').files[0],logo=gf('logo').files[0];
        if(pdf&&(!/\.pdf$/i.test(pdf.name)||pdf.size>20*1024*1024)){gf('ajustes').open=true;gMensaje('Selecciona un PDF de hasta 20 MB.','error');return false;}
        if(logo&&(!['image/jpeg','image/png'].includes(logo.type)||logo.size>5*1024*1024)){gf('ajustes').open=true;gMensaje('Selecciona un logo JPG o PNG de hasta 5 MB.','error');return false;}
        return true;
    }
    async function guardarGub(e){
        e.preventDefault();if(!gubEditando||gubGuardando||!validarGub())return;
        const registro=construirRegistroGub(),id=registro.id;gubGuardando=true;gConfigurar(true);gMensaje('Guardando cambios…');
        let guardado=false;
        try{
            await asegurarDB();await guardar(registro);guardado=true;incorporar(registro);
            const c=convenios.find(x=>x.id===id);
            if(!c)throw Error('No se pudo recuperar el convenio guardado.');
            gubGuardando=false;convenioSeleccionado=c;seccionAnterior=gubOrigen;
            poblarGub(c);gConfigurar(false);actualizarRuta();
            gMensaje('Cambios guardados correctamente en este navegador.','exito');refrescar();await actualizarSelector();
        }catch(err){console.error(err);gMensaje(guardado?'La ficha se guardó, pero no se pudo actualizar toda la vista. Abre de nuevo el convenio.':'No fue posible guardar los cambios. Revisa el almacenamiento del navegador.','error');}
        finally{gubGuardando=false;if(seccionActual==='detalle-gubernamental')gConfigurar(gubEditando);}
    }
    function prepararGub(){
        if(!gform())return;
        gform().addEventListener('submit',guardarGub);
        const cambiar=e=>{
            if(!gubEditando)return;
            gubSucio=true;
            if(e.target.id==='gub-firma'){
                const anterior=gubBase?.['gub-firma'];
                if(!gv('fecha-inicio')||gv('fecha-inicio')===anterior)gf('fecha-inicio').value=gv('firma');
            }
            if(e.target.id==='gub-indefinido'&&gcheck('indefinido'))gf('vencimiento').value='';
            gActualizar();
        };
        gform().addEventListener('input',cambiar);gform().addEventListener('change',cambiar);
        gf('regresar').onclick=()=>salirGub();gf('cancelar').onclick=()=>salirGub(true);
        gf('ver-pdf').onclick=()=>{if(convenioSeleccionado)abrirPDF(convenioSeleccionado.id);};
        setInterval(()=>{if(seccionActual==='detalle-gubernamental'&&gubOriginal)gActualizar();},60000);
    }

    /* Ficha empresarial: consulta y edición directa sobre el mismo convenio. */
    let empOriginal=null,empBase=null,empEditando=false,empGuardando=false,empSucio=false,empOrigen='convenios';
    const empF=k=>elemento('emp-'+k);
    const empForm=()=>empF('form');
    const empV=k=>empF(k).value.trim();
    const empCheck=k=>empF(k).checked;
    const empFields=()=>Array.from(empForm().querySelectorAll('input,select,textarea'));
    const empSnapshot=()=>Object.fromEntries(empFields().filter(e=>e.id&&e.type!=='file').map(e=>[e.id,e.type==='checkbox'||e.type==='radio'?e.checked:e.value]));
    const empCambio=k=>empBase?.['emp-'+k]!==empSnapshot()['emp-'+k];
    const empOtros=()=>empCheck('otros-si')?'si':empCheck('otros-no')?'no':'';
    const empAdicionales=()=>Array.from(empForm().querySelectorAll('[name="ficha-emp-adicionales"]:checked')).map(el=>el.value);
    function empMensaje(texto,tipo='') {
        const e=empF('mensaje');e.textContent=texto;e.className=tipo;e.hidden=!texto;
    }
    function empPoner(k,val) {
        const e=empF(k), s=String(val??'');
        if(e.tagName==='SELECT'&&s&&!Array.from(e.options).some(o=>o.value===s))e.add(new Option(s,s));
        if(e.type==='checkbox'||e.type==='radio')e.checked=!!val;
        else e.value=s;
    }
    function empFecha(x) {const f=convertirFecha(x);return f?sumarDias(f,0):'';}
    function empFechas() {
        const o=empOriginal||{}, nuevaFirma=empV('firma'), nuevoInicio=empV('fecha-inicio'), indef=empCheck('indefinido');
        const fin=indef?'':empV('vencimiento');
        const f={...o,fechaFirma:nuevaFirma,fechaInicio:nuevoInicio||nuevaFirma,fechaFin:fin,vigenciaIndefinida:indef,pendienteFirma:empCheck('pendiente')};
        if(empCambio('pendiente')){f.formalizado=!f.pendienteFirma;f.estatus=f.pendienteFirma?'pendiente-de-firma':'';}
        return f;
    }
    function empActualizar() {
        const indef=empCheck('indefinido'), otros=empOtros();
        empF('vencimiento').disabled=!empEditando||empGuardando||indef;
        empF('municipio-fila').hidden=!['otros','estado-de-mexico'].includes(empV('alcaldia'));
        empForm().querySelectorAll('[name="ficha-emp-adicionales"]').forEach(e=>e.disabled=!empEditando||empGuardando||otros!=='si');
        empF('otros-lista').classList.toggle('emp-adicionales-inactivos',otros!=='si');
        const nums=GUB_NIV.map(k=>empV(k));
        empF('total-inscritos').textContent=nums.every(x=>x==='')?'—':String(nums.reduce((a,x)=>a+(Number(x)||0),0));
        empF('estado').innerHTML=generarEstado(empEditando?empFechas():empOriginal);
        empF('otra-fila').hidden=!empEditando&&!empCheck('actividad-otra-estado')&&!empV('otra-nombre');
    }
    function empConfigurar(edicion) {
        empEditando=edicion;
        const section=elemento('detalle-empresarial');
        section.classList.toggle('emp-editando',edicion);
        const bloqueado=(gruposInstituciones().get(identidadInstitucion(empOriginal))||[]).length>1;
        for(const e of empFields())e.disabled=!edicion||empGuardando;
        empF('institucion').readOnly=bloqueado;empF('siglas').readOnly=bloqueado;
        empF('folio').readOnly=true;
        empF('editar').disabled=edicion||empGuardando;empF('guardar').disabled=!edicion||empGuardando;
        empF('regresar').disabled=empGuardando;empF('cancelar').disabled=empGuardando;
        empF('cancelar').hidden=!edicion;
        empF('modo').hidden=!edicion;
        empF('modo').textContent=edicion?'Modo edición: modifica los cuadros y presiona Guardar cambios. Los cambios se guardan únicamente en este navegador.':'';
        empActualizar();
    }
    function poblarEmp(c,r=null) {
        empOriginal=r||c;empSucio=false;empBase=null;
        const g=c.empresarial||{}, d=c.domicilio||{};
        empF('alcaldia').replaceChildren(new Option('Seleccionar',''),...Object.entries(UBICACIONES).filter(([k])=>k!=='todos').map(([k,l])=>new Option(l,k)));
        // No conservar opciones importadas de otra institución.
        Array.from(empF('tipo').options).filter(e=>e.dataset.importada).forEach(e=>e.remove());
        if(g.tipo&&!Array.from(empF('tipo').options).some(e=>e.value===g.tipo)){const opt=new Option(g.tipo,g.tipo);opt.dataset.importada='1';empF('tipo').add(opt);}
        const ubic=c.ubicacion||ubicacionClave(c.alcaldia);
        const datos={institucion:c.institucion,firma:empFecha(c.fechaFirma),vencimiento:empFecha(c.fechaFin),indefinido:c.vigenciaIndefinida&&!c.fechaFin,
            'razon-social':g.razonSocial,'nombre-comercial':g.nombreComercial,tipo:g.tipo,ambito:g.ambito,descripcion:c.descripcion,direccion:typeof d==='string'?d:d.texto||[d.calle,d.numero].filter(Boolean).join(' '),colonia:d.colonia,cp:d.codigoPostal,
            alcaldia:ubic,ciudad:d.ciudad,municipio:['otros','estado-de-mexico'].includes(ubic)?d.alcaldia:'',
            siglas:c.siglas,'documento-titulo':c.titulo,'fecha-documento':empFecha(c.fechaDocumento),'fecha-inicio':empFecha(c.fechaInicio||c.fechaFirma),folio:c.id,observaciones:c.observaciones,
            pendiente:c.pendienteFirma===true||c.formalizado===false||(c.pendienteFirma==null&&['pendiente-de-firma','en-tramite'].includes(clave(c.estatus)))||(c.pendienteFirma==null&&!c.fechaFirma&&clave(c.estatus)==='pendiente'),
            'otra-nombre':g.otraNombre,'otros-si':g.otros==='si','otros-no':g.otros==='no'};
        for(const t of ['responsable','seguimiento'])for(const k of ['nombre','puesto','correo','telefono'])datos[t+'-'+k]=g[t]?.[k]??(t==='seguimiento'?c.contacto?.[k==='puesto'?'cargo':k]:undefined);
        for(const k of EMP_ACT){const a=g.actividades?.[k]||{};datos['actividad-'+k+'-estado']=!!a.realizada;datos['actividad-'+k+'-fecha']=empFecha(a.fecha);datos['actividad-'+k+'-comentarios']=a.comentarios;}
        for(const k of GUB_NIV)datos[k]=g.inscritos?.[k];
        for(const k of camposLista)datos[k]=valorLista(c[k]);
        for(const [k,val] of Object.entries(datos))empPoner(k,val);
        const adicionales=[...new Set(['practicas-profesionales','bolsa-de-trabajo','academico','servicio-social','intercambio',...lista(g.adicionales)])];
        empF('otros-lista').replaceChildren();
        adicionales.forEach((k,i)=>{
            const l=document.createElement('label'), e=document.createElement('input');
            e.type='checkbox';e.id='emp-adicional-'+i;e.name='ficha-emp-adicionales';e.value=k;e.checked=lista(g.adicionales).includes(k);
            l.append(e,document.createTextNode(' '+(k==='academico'?'Colaboración académica':CATEGORIAS[k]?nombreCategoria(k):k)));
            empF('otros-lista').append(l);
        });
        empF('pdf').value='';empF('logo').value='';empF('quitar-pdf').checked=false;empF('quitar-logo').checked=false;
        empF('ver-pdf').disabled=!c.documentos?.length;
        empF('aviso-demostracion').hidden=!c.demostracion;
        empF('ajustes').open=true;
        empBase=empSnapshot();empMensaje('');
    }
    function abrirConsultaEmp(c) {
        empOrigen=seccionAnterior==='detalle-empresarial'?'convenios':seccionAnterior||'convenios';
        convenioSeleccionado=c;poblarEmp(c);empConfigurar(false);cambiarSeccion('detalle-empresarial');
    }
    abrirDetalleEmpresarial=abrirConsultaEmp;
    async function abrirEdicionEmp(c,origen){
        if(empGuardando||abriendoEdicion)return;
        abriendoEdicion=true;
        try{
            await asegurarDB();
            const raw=(await leer()).find(x=>String(x.id)===String(c.id)&&categoriaClave(x.categoria)==='empresariales');
            if(!raw&&c.registroLocal)throw Error('No se encontró el registro local.');
            const r=raw?{...normalizarConvenio(raw),...raw,categoria:c.categoria,alcaldia:c.ubicacion}:copiaEditableConvenio(c);
            empOrigen=origen==='detalle-empresarial'?empOrigen:origen||'convenios';
            convenioSeleccionado=c;seccionAnterior=empOrigen;
            poblarEmp(c,r);empConfigurar(true);cambiarSeccion('detalle-empresarial');empF('institucion').focus();
        }catch(e){console.error(e);mostrarMensaje('No se pudo abrir la edición empresarial.','error');}
        finally{abriendoEdicion=false;}
    }
    function salirEmp(cancelar=false) {
        if(empGuardando)return;
        if(empSucio&&!window.confirm('¿Salir sin guardar los cambios de este convenio?'))return;
        empSucio=false;
        if(cancelar&&convenioSeleccionado){poblarEmp(convenioSeleccionado);empConfigurar(false);return;}
        empEditando=false;convenioSeleccionado=null;cambiarSeccion(elemento(empOrigen)?empOrigen:'convenios');
    }
    function construirRegistroEmp() {
        const o=empOriginal, g=o.empresarial||{}, base=empBase, actual=empSnapshot();
        const cambio=k=>base['emp-'+k]!==actual['emp-'+k];
        const registro={...o,categoria:'empresariales',alcaldia:empV('alcaldia'),ubicacion:empV('alcaldia'),
            institucionId:identidadInstitucion(o),demostracion:true,registroLocal:true,actualizacion:sumarDias(fechaHoy(),0)};
        const basicos={institucion:'institucion',siglas:'siglas',titulo:'documento-titulo',descripcion:'descripcion',fechaDocumento:'fecha-documento',observaciones:'observaciones'};
        for(const [prop,campo] of Object.entries(basicos))if(cambio(campo))registro[prop]=empV(campo);
        if(['firma','fecha-inicio','vencimiento','indefinido','pendiente'].some(cambio)) {
            const f=empFechas();
            for(const k of ['fechaFirma','fechaInicio','fechaFin','vigenciaIndefinida','pendienteFirma','formalizado','estatus'])if(Object.hasOwn(f,k))registro[k]=f[k];
            registro.fechaVencimiento=f.fechaFin;registro.duracion=f.vigenciaIndefinida?'indefinida':'personalizada';
        }
        if(['direccion','colonia','cp','alcaldia','ciudad','municipio'].some(cambio)){
            const d=typeof o.domicilio==='string'?{calle:o.domicilio}:{...(o.domicilio||{})};
            if(cambio('direccion')){d.calle=empV('direccion');d.numero='';d.texto='';}
            if(cambio('colonia'))d.colonia=empV('colonia');if(cambio('cp'))d.codigoPostal=empV('cp');if(cambio('ciudad'))d.ciudad=empV('ciudad');
            if(cambio('alcaldia')||cambio('municipio'))d.alcaldia=['otros','estado-de-mexico'].includes(registro.alcaldia)&&empV('municipio')?empV('municipio'):nombreUbicacion(registro.alcaldia);
            registro.domicilio=d;
        }
        const nuevo={...g};
        for(const k of ['tipo','ambito','otra-nombre'])if(cambio(k))nuevo[k==='otra-nombre'?'otraNombre':k]=empV(k);
        for(const [campo,prop] of [['razon-social','razonSocial'],['nombre-comercial','nombreComercial']])if(cambio(campo))nuevo[prop]=empV(campo);
        for(const t of ['responsable','seguimiento']) {
            const ks=['nombre','puesto','correo','telefono'];
            if(ks.some(k=>cambio(t+'-'+k)))nuevo[t]={...(g[t]||{}),...Object.fromEntries(ks.map(k=>[k,empV(t+'-'+k)]))};
        }
        nuevo.actividades={...(g.actividades||{})};
        for(const k of EMP_ACT){
            const pre='actividad-'+k+'-';
            if(['estado','fecha','comentarios'].some(s=>cambio(pre+s)))nuevo.actividades[k]={...(g.actividades?.[k]||{}),realizada:empCheck(pre+'estado'),fecha:empV(pre+'fecha'),comentarios:empV(pre+'comentarios')};
        }
        nuevo.inscritos={...(g.inscritos||{})};
        for(const k of GUB_NIV)if(cambio(k))nuevo.inscritos[k]=empV(k)===''?null:Number(empV(k));
        if(cambio('otros-si')||cambio('otros-no')||Object.keys(actual).some(k=>k.startsWith('emp-adicional-')&&actual[k]!==base[k])){nuevo.otros=empOtros();nuevo.adicionales=empOtros()==='si'?empAdicionales():[];}
        registro.empresarial=nuevo;
        for(const k of camposLista)if(cambio(k))registro[k]=empV(k).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
        const pdf=empF('pdf').files[0]||(!empCheck('quitar-pdf')?o.pdfBlob:null)||null,logo=empF('logo').files[0]||(!empCheck('quitar-logo')?o.logoBlob:null)||null;
        registro.pdfBlob=pdf;registro.logoBlob=logo;
        registro.documentos=pdf||empCheck('quitar-pdf')?[]:o.documentos||[];
        registro.logo=empCheck('quitar-logo')?'':o.logo||'';
        return registro;
    }
    function validarEmp(){
        const f=empFechas();
        if(!empV('institucion')||!UBICACIONES[empV('alcaldia')]||empV('alcaldia')==='todos'){empMensaje('Completa el nombre de la empresa y la alcaldía.','error');return false;}
        if(f.fechaInicio&&f.fechaFin&&f.fechaFin<f.fechaInicio){empMensaje('El vencimiento no puede ser anterior al inicio.','error');empF('vencimiento').focus();return false;}
        if(GUB_NIV.some(k=>empV(k)!==''&&(!Number.isSafeInteger(Number(empV(k)))||Number(empV(k))<0))||!Number.isSafeInteger(GUB_NIV.reduce((a,k)=>a+(Number(empV(k))||0),0))){empMensaje('Las cantidades de inscritos deben ser números enteros no negativos.','error');return false;}
        const invalido=empFields().find(e=>e.willValidate&&!e.validity.valid&&(e.required||e.type==='number'||e.type==='file'||empCambio(e.id.replace(/^emp-/,''))));
        if(invalido){const d=invalido.closest('details');if(d)d.open=true;invalido.reportValidity();empMensaje('Revisa los campos indicados antes de guardar.','error');return false;}
        const pdf=empF('pdf').files[0],logo=empF('logo').files[0];
        if(pdf&&(!/\.pdf$/i.test(pdf.name)||pdf.size>20*1024*1024)){empF('ajustes').open=true;empMensaje('Selecciona un PDF de hasta 20 MB.','error');return false;}
        if(logo&&(!['image/jpeg','image/png'].includes(logo.type)||logo.size>5*1024*1024)){empF('ajustes').open=true;empMensaje('Selecciona un logo JPG o PNG de hasta 5 MB.','error');return false;}
        return true;
    }
    async function guardarEmp(e){
        e.preventDefault();if(!empEditando||empGuardando||!validarEmp())return;
        const registro=construirRegistroEmp(),id=registro.id;empGuardando=true;empConfigurar(true);empMensaje('Guardando cambios…');
        let guardado=false;
        try{
            await asegurarDB();await guardar(registro);guardado=true;incorporar(registro);
            const c=convenios.find(x=>x.id===id);
            if(!c)throw Error('No se pudo recuperar el convenio guardado.');
            empGuardando=false;convenioSeleccionado=c;seccionAnterior=empOrigen;
            poblarEmp(c);empConfigurar(false);actualizarRuta();
            empMensaje('Cambios guardados correctamente en este navegador.','exito');refrescar();await actualizarSelector();
        }catch(err){console.error(err);empMensaje(guardado?'La ficha se guardó, pero no se pudo actualizar toda la vista. Abre de nuevo el convenio.':'No fue posible guardar los cambios. Revisa el almacenamiento del navegador.','error');}
        finally{empGuardando=false;if(seccionActual==='detalle-empresarial')empConfigurar(empEditando);}
    }
    function prepararEmp(){
        if(!empForm())return;
        empForm().addEventListener('submit',guardarEmp);
        const cambiar=e=>{
            if(!empEditando)return;
            empSucio=true;
            if(e.target.id==='emp-firma'){
                const anterior=empBase?.['emp-firma'];
                if(!empV('fecha-inicio')||empV('fecha-inicio')===anterior)empF('fecha-inicio').value=empV('firma');
            }
            if(e.target.id==='emp-indefinido'&&empCheck('indefinido'))empF('vencimiento').value='';
            empActualizar();
        };
        empForm().addEventListener('input',cambiar);empForm().addEventListener('change',cambiar);
        empF('regresar').onclick=()=>salirEmp();empF('cancelar').onclick=()=>salirEmp(true);
        empF('ver-pdf').onclick=()=>{if(convenioSeleccionado)abrirPDF(convenioSeleccionado.id);};
        setInterval(()=>{if(seccionActual==='detalle-empresarial'&&empOriginal)empActualizar();},60000);
    }

    function prepararFichaEditable(form) {
        if(!formFicha())return;
        formFicha().noValidate=true; // Validación propia: también abre los apartados editables cerrados.
        const nota=document.createElement('p');
        nota.id='ficha-prepa-nota';nota.className='prepa-aviso-privacidad';
        formFicha().before(nota);
        const iniciar=elemento('registro-abrir-ficha-prepa');
        function actualizarEntrada(automatico=false) {
            const prepa=v('categoria')==='prepas-semillero';
            iniciar.hidden=!prepa;iniciar.disabled=!fichaDBDisponible;
            if(!prepa||!automatico||seccionActual!=='registro')return;
            // El asistente conserva su captura guiada original; el usuario puede abrir la ficha con el botón.
    

            const existente=document.querySelector('[name="modoInstitucion"]:checked')?.value==='existente';
            if(existente&&!v('institucion-id'))return;
            abrirNuevaFicha();
        }
        iniciar.onclick=abrirNuevaFicha;
        campo('categoria').addEventListener('change',()=>actualizarEntrada(false));
        campo('institucion-existente').addEventListener('change',()=>actualizarEntrada(false));
        form.querySelectorAll('[name="modoInstitucion"]').forEach(e=>e.addEventListener('change',()=>actualizarEntrada(false)));
        form.addEventListener('reset',()=>setTimeout(()=>actualizarEntrada(false),0));
        document.addEventListener('click',e=>{
            const b=e.target.closest('[data-editar-convenio], [data-editar-prepa]');
            if(!b||b.disabled)return;
            e.preventDefault();
            abrirEdicionConvenio(b.dataset.editarConvenio||b.dataset.editarPrepa,seccionActual);
        });
        formFicha().addEventListener('submit',guardarFicha);
        formFicha().addEventListener('input',e=>{
            if(fichaModo==='consulta')return;
            fichaSucio=true;
            if(e.target.closest('#ficha-prepa-tabla-alumnos'))actualizarTotalFicha();
            if(e.target.id==='ficha-prepa-domicilio-texto'){
                fichaDireccionLibre=true;
                for(const k of camposDireccionFicha)ponerFicha(k,'');
            }else if(camposDireccionFicha.some(k=>e.target.id==='ficha-prepa-'+k)){
                fichaDireccionLibre=false;
                ponerFicha('domicilio-texto',textoDireccionFicha());
            }
        });
        formFicha().addEventListener('change',e=>{
            if(fichaModo==='consulta')return;fichaSucio=true;
            if(['ficha-prepa-fecha-firma','ficha-prepa-fecha-inicio','ficha-prepa-fecha-fin','ficha-prepa-duracion','ficha-prepa-pendiente','ficha-prepa-indefinido'].includes(e.target.id)) actualizarFechasFicha(e.target.id);
            if(e.target.id==='ficha-prepa-alcaldia')pintarUbicacionFicha();
            if(['ficha-prepa-alcaldia','ficha-prepa-municipio'].includes(e.target.id)&&!fichaDireccionLibre)ponerFicha('domicilio-texto',textoDireccionFicha());
            if(e.target.type==='file')actualizarArchivosFicha();
        });
        fp('agregar-platica').onclick=()=>{
            if(!valorFicha('platica-nombre')||!valorFicha('platica-fecha')){mensajeFicha('Escribe el nombre y fecha de la plática.','error');return;}
            fichaPlaticas.push({nombre:valorFicha('platica-nombre'),fecha:valorFicha('platica-fecha')});
            ponerFicha('platica-nombre','');ponerFicha('platica-fecha','');fichaSucio=true;pintarPlaticasFicha();mensajeFicha('');
        };
        fp('agregar-alumnos').onclick=()=>{fichaSucio=true;agregarFilaFicha().querySelector('input').focus();};
        fp('regresar').onclick=()=>salirFicha();
        fp('cancelar').onclick=()=>salirFicha(true);
        fp('editar').onclick=()=>abrirEdicionFicha(convenioSeleccionado?.id,fichaOrigen);
        fp('nueva').onclick=()=>{
            if(fichaSucio&&!window.confirm('¿Descartar los cambios y crear una nueva ficha?'))return;
            fichaSucio=false;convenioSeleccionado=null;form.reset();cambiarSeccion('registro');
        };
        fp('ver-pdf').onclick=()=>{if(convenioSeleccionado)abrirPDF(convenioSeleccionado.id,0);};
        setInterval(()=>{if(seccionActual==='ficha-prepa' && !fichaGuardando)actualizarFechasFicha('',fichaModo!=='consulta');},60000);
        actualizarEntrada(false);
    }
    // La ficha se abre desde las consultas existentes, sin cambiar rutas de las otras categorías.
    const detallePrepaAnterior=abrirDetallePrepa;
    abrirDetallePrepa=function(c) {
        if(!formFicha()||!fp('nota'))return detallePrepaAnterior(c);
        abrirConsultaFicha(c);
    };

    document.addEventListener('DOMContentLoaded', async () => {
        const form=elemento('form-registro-convenio'); if(!form) return;
        sincronizarSeguimientoPrepas();
        campo('categoria').addEventListener('change', sincronizarSeguimientoPrepas);
        form.addEventListener('reset', () => setTimeout(sincronizarSeguimientoPrepas, 0));
        mostrar('registro-vinculacion-institucion',true);
        actualizarSelectorInstituciones(); actualizarModoInstitucion();
        form.querySelectorAll('[name="modoInstitucion"]').forEach(r=>r.addEventListener('change',()=>{actualizarSelectorInstituciones();actualizarModoInstitucion(true);}));
        campo('institucion-existente').addEventListener('change',()=>actualizarModoInstitucion(true));
        document.addEventListener('click',e=>{const b=e.target.closest('[data-institucion]');if(b)abrirInstitucion(b.dataset.institucion);});
        escuchar('institucion-detalle-regresar','click',()=>cambiarSeccion('catalogos'));
        escuchar('institucion-agregar-convenio','click',()=>{const id=institucionActual;form.reset();cambiarSeccion('registro');setTimeout(()=>{formModo('existente');actualizarSelectorInstituciones();campo('institucion-existente').value=id;actualizarModoInstitucion(true);},0);});

        const aviso=document.querySelector('#registro .registro-aviso p');
        if(aviso) aviso.textContent='Usa únicamente datos ficticios. Los registros y archivos se guardan en este navegador; no se publican en GitHub ni se comparten con otros usuarios.';
        form.addEventListener('change',actualizar);
        campo('continuar').onclick=elegirFichaRegistro;
        campo('cambiar-seleccion').onclick=()=>{
            if(editando)return;
            if(!confirm('Para cambiar la selección se reiniciará la ficha actual. ¿Continuar?'))return;
            prepararOtroConvenio(v('institucion-id'),{categoria:v('categoria'),alcaldia:v('alcaldia'),'tipo-beneficio':v('tipo-beneficio')});
        };
        pintarRegistroGuiado(false);

        form.addEventListener('input',actualizarGubRegistro); form.addEventListener('input',actualizarEmpRegistro);
        const editarBeneficio=document.createElement('button'); editarBeneficio.type='button'; editarBeneficio.className='btn btn-secundario'; editarBeneficio.innerHTML='<i class="fa-solid fa-pen" aria-hidden="true"></i> Editar'; editarBeneficio.hidden=true;
        elemento('ficha-regresar').after(editarBeneficio);
        const detalleOriginal=abrirDetalleGeneral;
        abrirDetalleGeneral=function(c){detalleOriginal(c); editarBeneficio.hidden=!esConvenioEditable(c); if(c.categoria==='beneficios'){const obs=elemento('ficha-observaciones');obs.textContent=[c.observaciones,c.beneficioWeb,c.beneficioSucursales].filter(Boolean).join(' · ')||'Sin observaciones.';}};
        const editarSeleccionado=()=>abrirEdicionConvenio(convenioSeleccionado?.id,seccionAnterior||'convenios');
        editarBeneficio.onclick=editarSeleccionado;
        for(const k of ['gub','int','acad','emp'])elemento(k+'-editar').onclick=editarSeleccionado;
        elemento('registro-regresar-principal').addEventListener('click',e=>{if(editando){e.stopPropagation();salirEdicionGeneral();}});
        elemento('registro-cancelar-principal').addEventListener('click',e=>{if(editando){e.stopPropagation();salirEdicionGeneral();}});
        elemento('registro-edicion-guardar').addEventListener('click',()=>form.requestSubmit());
        form.addEventListener('input',()=>{if(editando)sucioEdicion=true;});
        form.addEventListener('change',()=>{if(editando)sucioEdicion=true;});
        form.addEventListener('click',e=>{if(editando&&e.target.closest('button:not([type="submit"])'))sucioEdicion=true;});
        const navegarEdicion=cambiarSeccion;
        cambiarSeccion=function(id) {
            if(seccionActual==='detalle-gubernamental'&&id!=='detalle-gubernamental'&&gubEditando){
                if(gubGuardando)return;
                if(gubSucio&&!window.confirm('¿Salir sin guardar los cambios de este convenio?')){
                    convenioSeleccionado=convenios.find(c=>c.id===gubOriginal.id)||gubOriginal;
                    seccionAnterior=gubOrigen;return;
                }
                gubEditando=false;gubSucio=false;
            }
            if(seccionActual==='detalle-empresarial'&&id!=='detalle-empresarial'&&empEditando){
                if(empGuardando)return;
                if(empSucio&&!window.confirm('¿Salir sin guardar los cambios de este convenio?')){
                    convenioSeleccionado=convenios.find(c=>c.id===empOriginal.id)||empOriginal;
                    seccionAnterior=empOrigen;return;
                }
                empEditando=false;empSucio=false;
            }
            // Si se navega a otra pantalla con el menú, abandonar el modo de edición sin guardar.
            if(seccionActual==='registro'&&id!=='registro'&&editando&&!guardando){
                if(sucioEdicion&&!window.confirm('¿Salir sin guardar los cambios de este convenio?'))return;
                editando=null;modoEdicionGeneral(false);form.reset();
            }
            return navegarEdicion(id);
        };
        setInterval(()=>{if(seccionActual==='registro') actualizarFechas();},60000);
        document.addEventListener('visibilitychange',()=>{if(!document.hidden && seccionActual==='registro') actualizarFechas();});
        campo('pdf').addEventListener('change',archivos); campo('logo').addEventListener('change',archivos);
        for(const tipo of ['pdf','logo']) campo('quitar-'+tipo).onclick=()=>{campo(tipo).value=''; if(tipo==='pdf'){pdfAnterior=null;quitarPdfEdicion=true;} else {logoAnterior=null;quitarLogoEdicion=true;} archivos();};
        campo('agregar-platica').onclick=()=>{if(!v('platica-nombre') || !v('platica-fecha')) {mensaje('Escribe el nombre y fecha de la plática.','error');return;} platicas.push({nombre:v('platica-nombre'),fecha:v('platica-fecha')}); campo('platica-nombre').value='';campo('platica-fecha').value='';pintarPlaticas();mensaje('');};
        const nuevoFolio=()=> 'LOCAL-'+(crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''));
        form.addEventListener('reset',()=>setTimeout(()=>{editando=null;camposInicialesEdicion=null;sucioEdicion=false;quitarPdfEdicion=false;quitarLogoEdicion=false;while(opcionesEdicion.length)opcionesEdicion.pop().remove();modoEdicionGeneral(false); actualizarModoInstitucion(); inicioAutomatico=''; pdfAnterior=null; logoAnterior=null; campo('categoria').disabled=false; campo('guardar').textContent='Registrar convenio'; campo('modo-edicion').textContent='Nuevo registro local'; platicas=[];cargarIntRegistro({});pintarPlaticas();archivos();actualizar();campo('folio').value=nuevoFolio();mensaje('');},0));
        configurarMultiples(form);
        prepararFichaEditable(form);
        prepararGub();
        prepararEmp();
        try { await asegurarDB(); await actualizarSelector(); fichaDBDisponible=true; if(formFicha()) {elemento('registro-abrir-ficha-prepa').disabled=false;if(seccionActual==='ficha-prepa')configurarModoFicha(fichaModo);} } catch(e) { console.error(e); mensaje('No se pudo habilitar el almacenamiento local.','error');return; }
        try { actualizar(); campo('folio').value=nuevoFolio(); campo('modo-edicion').textContent='Nuevo registro local'; campo('guardar').disabled=false; }
        catch(e) { console.error('Error al preparar el formulario:',e); mensaje('No se pudo preparar el formulario. Revisa la consola.','error'); campo('guardar').disabled=true; }
        campo('prepa-existente').onchange=()=>campo('editar-prepa').disabled=!campo('prepa-existente').value;
        campo('editar-prepa').onclick=async()=>{try { const r=(await leer()).find(x=>x.id===campo('prepa-existente').value && categoriaClave(x.categoria)==='prepas-semillero'); if(r){if(formFicha()) await abrirEdicionFicha(r.id,'registro');else cargarEdicion(r);} } catch(e){mensaje('No se pudo cargar la preparatoria.','error');}};
        campo('nueva-prepa').onclick=()=>{if(formFicha()){abrirNuevaFicha();return;}form.reset();setTimeout(()=>{campo('categoria').value='prepas-semillero';actualizar();},0);};
        form.addEventListener('submit',async e=>{
            e.preventDefault(); if(guardando)return;
            if(!editando&&!registroFichaAbierta){elegirFichaRegistro();return;}
            if(!form.reportValidity())return;
            if(!v('nombre') || !CATEGORIAS[v('categoria')] || (!UBICACIONES[v('alcaldia')] || v('alcaldia')==='todos')) {mensaje('Completa la clasificación y el nombre.','error');return;}
            actualizarFechas(); const fechas=vigencia(); if(fechas.fechaInicio && fechas.fechaFin && fechas.fechaFin<fechas.fechaInicio) {mensaje('El vencimiento no puede ser anterior al inicio.','error');return;}
            const pdf=campo('pdf').files[0] || pdfAnterior, logo=campo('logo').files[0] || logoAnterior;
            if(pdf && (!/\.pdf$/i.test(pdf.name) || pdf.size>20*1024*1024)) {mensaje('Selecciona un PDF de hasta 20 MB.','error');return;}
            if(logo && (!['image/jpeg','image/png'].includes(logo.type) || logo.size>5*1024*1024)) {mensaje('Selecciona un logo JPG o PNG de hasta 5 MB.','error');return;}
            const contacto=tipo=>({nombre:v(tipo+'-nombre'),correo:v(tipo+'-correo'),telefono:v(tipo+'-telefono')});
            const prepa=v('categoria')==='prepas-semillero';
            let registro={...(editando||{}),id:editando?.id || campo('folio').value,institucion:v('nombre'),siglas:v('siglas'),titulo:v('tipo'),categoria:v('categoria'),alcaldia:v('alcaldia'),descripcion:v('descripcion'),fechaDocumento:v('fecha-documento'),fechaFirma:v('fecha-firma'),...fechas,demostracion:true,registroLocal:true,publicado:editando?.publicado??true,activo:editando?.activo??true,visibilidad:editando?.visibilidad||'publico',domicilio:{calle:v('calle'),numero:v('numero'),colonia:v('colonia'),codigoPostal:v('cp'),alcaldia:v('municipio') && ['otros','estado-de-mexico'].includes(v('alcaldia')) ? v('municipio') : nombreUbicacion(v('alcaldia')),ciudad:v('ciudad')},contacto:prepa?{}:{...contacto('contacto'),cargo:v('contacto-cargo'),extension:v('contacto-extension')},beneficios:prepa?[]:lineas('beneficios'),requisitos:prepa?[]:lineas('requisitos'),renovacion:prepa?[]:lineas('renovacion'),beneficiarios:prepa?[]:lineas('beneficiarios'),observaciones:v('observaciones'),documentos:pdf?[]:quitarPdfEdicion?[]:editando?.documentos||[],logo:quitarLogoEdicion?'':editando?.logo||'',actualizacion:sumarDias(fechaHoy(),0),pdfBlob:pdf||null,logoBlob:logo||null};
            if(registro.categoria==='beneficios') {
                registro.tipoBeneficio=v('tipo-beneficio');
                registro.alcaldia=v('alcaldia')||'otros';
                registro.titulo=editando?.titulo||'Convenio de beneficios';
                registro.beneficiarios=[...form.querySelectorAll('[name="beneficio-publico"]:checked')].map(el=>el.value);
                registro.beneficioWeb=v('beneficio-web'); registro.beneficioSucursales=v('beneficio-sucursales');
                registro.pendienteFirma=false; registro.estatus='';
                registro.domicilio=editando?.domicilio||{alcaldia:nombreUbicacion(registro.alcaldia)};
                registro.domicilio={...registro.domicilio,alcaldia:nombreUbicacion(registro.alcaldia)};
                for(const k of ['siglas','descripcion','fechaDocumento','fechaFirma','renovacion']) registro[k]=editando?.[k]??(k==='renovacion'?[]:'');
                registro.contacto.cargo=editando?.contacto?.cargo||''; registro.contacto.extension=editando?.contacto?.extension||'';
            }
            if(prepa){registro.prepa={director:contacto('director'),orientador:contacto('orientador'),platicas:[...platicas],actividades:Object.fromEntries(['entregaPlaca','entregaCarpeta','visitaUMP','futbolInterprepas'].map(n=>[n,form.querySelector(`input[name="${n}"]:checked`)?.value==='true']))};registro.totalInscritos=v('total-alumnos')===''?null:Number(v('total-alumnos'));}
            if(registro.categoria==='gubernamentales') {
                const gcontact=t=>Object.fromEntries(['nombre','puesto','correo','telefono'].map(k=>[k,v('gub-'+t+'-'+k)]));
                const otros=form.querySelector('[name="gub-otros"]:checked')?.value||'';
                registro.gubernamental={tipo:v('gub-tipo'),ambito:v('gub-ambito'),responsable:gcontact('responsable'),seguimiento:gcontact('seguimiento'),actividades:Object.fromEntries(GUB_ACT.map(k=>[k,{realizada:campo('gub-actividad-'+k).checked,fecha:v('gub-actividad-'+k+'-fecha'),comentarios:v('gub-actividad-'+k+'-comentarios')}])),otraNombre:v('gub-otra-nombre'),inscritos:Object.fromEntries(GUB_NIV.map(k=>[k,v('gub-'+k)===''?null:Number(v('gub-'+k))])),otros,adicionales:otros==='si'?[...form.querySelectorAll('[name="gub-adicionales"]:checked')].map(el=>el.value):[]};
            }
            if(registro.categoria==='empresariales') {
                const gcontact=t=>Object.fromEntries(['nombre','puesto','correo','telefono'].map(k=>[k,v('emp-'+t+'-'+k)]));
                const otros=form.querySelector('[name="emp-otros"]:checked')?.value||'';
                registro.empresarial={razonSocial:v('emp-razon-social'),nombreComercial:v('emp-nombre-comercial'),tipo:v('emp-tipo'),ambito:v('emp-ambito'),responsable:gcontact('responsable'),seguimiento:gcontact('seguimiento'),actividades:Object.fromEntries(EMP_ACT.map(k=>[k,{realizada:campo('emp-actividad-'+k).checked,fecha:v('emp-actividad-'+k+'-fecha'),comentarios:v('emp-actividad-'+k+'-comentarios')}])),otraNombre:v('emp-otra-nombre'),inscritos:Object.fromEntries(GUB_NIV.map(k=>[k,v('emp-'+k)===''?null:Number(v('emp-'+k))])),otros,adicionales:otros==='si'?[...form.querySelectorAll('[name="emp-adicionales"]:checked')].map(el=>el.value):[]};
            }
            if(registro.categoria==='academico') {
                const contactoAcad=t=>Object.fromEntries(['nombre','puesto','correo','telefono'].map(k=>[k,v('acad-'+t+'-'+k)]));
                registro.academico={tipo:v('acad-tipo'),ambito:v('acad-ambito'),responsable:contactoAcad('responsable'),seguimiento:contactoAcad('seguimiento'),actividades:Object.fromEntries(ACAD_ACT.map(k=>[k,{realizada:campo('acad-actividad-'+k).checked,fecha:v('acad-actividad-'+k+'-fecha'),comentarios:v('acad-actividad-'+k+'-comentarios')}])),otraNombre:v('acad-otra-nombre')};
            }
            if(registro.categoria==='intercambio') {
                if (INT_CAMPOS.some(k=>v('int-'+k))) { mensaje('Agrega o cancela la actividad pendiente antes de guardar.','error'); return; }
                registro.intercambio={tipo:v('int-tipo'),ambito:v('int-ambito'),pais:v('int-pais'),responsable:contactoInt('responsable'),seguimiento:contactoInt('seguimiento'),areas:[...form.querySelectorAll('[name="int-area"]:checked')].map(el=>el.value),actividades:actividadesInt.map(a=>({...a}))};
                registro.domicilio.pais=registro.intercambio.pais;
            }
            if(editando){
                // Keep structured lists unchanged unless the user actually edited the corresponding text.
                for(const k of camposLista)if(k!=='beneficiarios'||registro.categoria!=='beneficios') {
                    if(camposSinCambios(k))registro[k]=editando[k]||[];
                }
                if(registro.categoria==='beneficios'){
                    const opciones=Array.from(form.querySelectorAll('[name="beneficio-publico"]')).map(x=>x.value);
                    const anteriores=lista(editando.beneficiarios);
                    registro.beneficiarios=[...anteriores.filter(x=>!opciones.includes(x)),...registro.beneficiarios];
                }
                if(camposSinCambios('calle','numero','colonia','cp','ciudad','alcaldia','municipio')&&editando.domicilio!=null) registro.domicilio=editando.domicilio;
                else if(typeof registro.domicilio==='object'&&registro.categoria!=='beneficios')registro.domicilio={...registro.domicilio,texto:''};
                if(camposSinCambios('fecha-firma','fecha-inicio','fecha-fin','duracion','pendiente','indefinido')){for(const k of ['fechaFirma','fechaInicio','fechaFin','duracion','pendienteFirma','vigenciaIndefinida','estatus'])if(Object.hasOwn(editando,k))registro[k]=editando[k];}
                registro.ubicacion=registro.alcaldia;
                registro.institucionId=editando.institucionId||identidadInstitucion(editando);
                registro=combinarEdicionConvenio(editando,registro);
            }
            const asociado=editando?null:gruposInstituciones().get(v('institucion-id'));
            if(document.querySelector('[name="modoInstitucion"]:checked')?.value==='existente' && !asociado){mensaje('Selecciona una institución existente.','error');return;}
            registro.institucionId=asociado?v('institucion-id'):(editando?identidadInstitucion(editando):'INST-'+clave(registro.institucion));
            if(asociado){const c=representanteInstitucion(asociado);registro.institucion=c.institucion;registro.siglas=c.siglas||'';if(!logo){const origen=asociado.find(x=>x.logo);if(origen?.registroLocal){const original=(await leer()).find(x=>x.id===origen.id);registro.logoBlob=original?.logoBlob||null;registro.logo=original?.logo||'';}else registro.logo=origen?.logo||'';}}
            const eraEdicion=!!editando, destino=origenEdicion;
            guardando=true; campo('guardar').disabled=true; actualizarEncabezadoEdicion();campo('editar-prepa').disabled=true; campo('nueva-prepa').disabled=true;
            try {
                const adicionales=registrosAdicionales(registro);
                await guardar([registro,...adicionales]); [registro,...adicionales].forEach(incorporar); refrescar(); await actualizarSelector();
                form.reset();
                if(eraEdicion){
                    editando=null;modoEdicionGeneral(false);convenioSeleccionado=null;
                    cambiarSeccion(elemento(destino)?destino:'convenios');
                    mostrarMensaje('Cambios guardados localmente: '+registro.institucion,'exito');
                } else setTimeout(()=>{
                    mensaje('Convenio guardado localmente: '+registro.institucion,'exito');
                    const b=document.createElement('button'); b.type='button'; b.className='btn btn-secundario'; b.textContent='Ver convenio'; b.onclick=()=>abrirDetalle(registro.id);
                    const otro=document.createElement('button');otro.type='button';otro.className='btn btn-primario';otro.textContent='Registrar otro convenio de esta institución';otro.onclick=()=>prepararOtroConvenio(registro.institucionId);
                    campo('mensaje').append(document.createTextNode(' '),b,otro);
                    campo('mensaje').scrollIntoView({block:'center',behavior:'smooth'});
                },0);
            }
            catch(err){mensaje(err?.message || 'No se pudo completar el registro. Revisa el almacenamiento del navegador.','error');console.error(err);}
            finally{guardando=false;campo('guardar').disabled=false;actualizarEncabezadoEdicion();campo('nueva-prepa').disabled=false;campo('editar-prepa').disabled=!campo('prepa-existente').value;}
        });
    });
})();


/* Notificaciones de vigencia: no modifica los registros ni IndexedDB. */
(() => {
    const indicadoresOriginal = actualizarIndicadores;
    function alertas(incluirPruebas) {
        const hoy = fechaHoy();
        return convenios.filter(c => !c.demostracion || (incluirPruebas && c.registroLocal)).flatMap(c => {
            const fin = convertirFecha(c.fechaFin);
            const estado = obtenerEstado(c);
            if (!fin || !['vigente','por-vencer','vencido'].includes(estado)) return [];
            const dias = diferenciaDias(fin, hoy);
            return dias <= 60 ? [{c,dias}] : [];
        }).sort((a,b)=>a.dias-b.dias || a.c.institucion.localeCompare(b.c.institucion));
    }
    function actualizarAvisos() {
        const lista = elemento('avisos-lista');
        if (!lista) return;
        const items = alertas(elemento('avisos-pruebas').checked);
        const vencidos = items.filter(a=>a.dias<0).length;
        const contador = elemento('avisos-contador');
        contador.textContent = items.length > 99 ? '99+' : String(items.length);
        contador.hidden = !items.length;
        elemento('avisos-campana').setAttribute('aria-label', `Notificaciones de vigencia: ${items.length} alertas`);
        escribir('avisos-resumen', `${vencidos} vencidos · ${items.length-vencidos} próximos a vencer`);
        if (elemento('avisos-panel').hidden) return;
        const filtro = elemento('avisos-filtro').value;
        const visibles = items.filter(a=>filtro==='todos'||(filtro==='vencidos'?a.dias<0:a.dias>=0));
        lista.replaceChildren();
        if (!visibles.length) { lista.textContent='No hay alertas en esta selección.'; return; }
        for (const {c,dias} of visibles) {
            const b=document.createElement('button'); b.type='button'; b.className='avisos-item '+(dias<0?'vencido':dias<=7?'urgente':'proximo');
            const nombre=document.createElement('strong'); nombre.textContent=c.institucion;
            const detalle=document.createElement('small'); detalle.textContent=nombreCategoria(c.categoria)+' · '+nombreUbicacion(c.ubicacion)+(c.demostracion?' · Prueba local':'');
            const aviso=document.createElement('span'); aviso.textContent=dias<0?`Venció hace ${-dias} días`:dias===0?'Vence hoy':dias===1?'Vence mañana':`Vence en ${dias} días`;
            b.append(nombre,detalle,aviso); b.addEventListener('click',()=>{cerrar(); abrirDetalle(c.id);}); lista.append(b);
        }
    }
    function cerrar() { elemento('avisos-panel').hidden=true; elemento('avisos-campana').setAttribute('aria-expanded','false'); }
    actualizarIndicadores = function() { indicadoresOriginal(); actualizarAvisos(); };
    document.addEventListener('DOMContentLoaded',()=>{
        const boton=elemento('avisos-campana'); if(!boton)return;
        boton.addEventListener('click',()=>{const panel=elemento('avisos-panel'); if(!panel.hidden){cerrar();return;} panel.hidden=false; boton.setAttribute('aria-expanded','true'); actualizarAvisos();});
        elemento('avisos-cerrar').addEventListener('click',()=>{cerrar();boton.focus();});
        elemento('avisos-filtro').addEventListener('change',actualizarAvisos);
        elemento('avisos-pruebas').addEventListener('change',actualizarAvisos);
        document.addEventListener('click',e=>{if(!e.target.closest('.avisos-vigencia'))cerrar();});
        document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!elemento('avisos-panel').hidden){cerrar();boton.focus();}});
        actualizarAvisos();
    });
})();

/* Ficha y registro gubernamental */
const GUB_ACT=['reunion','platica','visita','otra'];
const GUB_NIV=['licenciatura','maestria','especialidad','doctorado'];
function actualizarGubRegistro(){
 const panel=elemento('registro-datos-gubernamental'); if(!panel)return;
 const visible=elemento('registro-categoria').value==='gubernamentales';
 panel.hidden=!visible; panel.querySelectorAll('input,select,textarea').forEach(el=>el.disabled=!visible);
 const otros=panel.querySelector('[name="gub-otros"]:checked')?.value==='si';
 const adicionales=elemento('registro-gub-otros-lista'); adicionales.hidden=!otros; adicionales.querySelectorAll('input').forEach(el=>el.disabled=!visible||!otros);
 const nums=GUB_NIV.map(k=>elemento('registro-gub-'+k).value);
 escribir('registro-gub-total',nums.every(x=>x==='')?'—':nums.reduce((a,x)=>a+(Number(x)||0),0));
}
var abrirDetalleGubernamental;

const EMP_ACT=['reunion','platica','visita','feria','otra'];
function actualizarEmpRegistro(){
 const panel=elemento('registro-datos-empresarial'); if(!panel)return;
 const visible=elemento('registro-categoria').value==='empresariales';
 panel.hidden=!visible; panel.querySelectorAll('input,select,textarea').forEach(el=>el.disabled=!visible);
 const otros=panel.querySelector('[name="emp-otros"]:checked')?.value==='si';
 const adicionales=elemento('registro-emp-otros-lista'); adicionales.hidden=!otros; adicionales.querySelectorAll('input').forEach(el=>el.disabled=!visible||!otros);
 const nums=GUB_NIV.map(k=>elemento('registro-emp-'+k).value);
 escribir('registro-emp-total',nums.every(x=>x==='')?'—':nums.reduce((a,x)=>a+(Number(x)||0),0));
}
var abrirDetalleEmpresarial;

const ACAD_ACT=["clase-espejo","sinodales","congreso","otra"];

/* Exportación Excel: utiliza los registros cargados, sin modificar su almacenamiento. */
(() => {
 const tipos=['general','completo','vencimientos'];
 const el=k=>elemento('exportacion-'+k);
 const texto=x=>x==null?'':Array.isArray(x)?x.map(texto).filter(Boolean).join('\n'):typeof x==='object'?Object.entries(x).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>k+': '+texto(v)).join(' | '):typeof x==='boolean'?(x?'Sí':'No'):String(x);
 const fecha=x=>{const d=convertirFecha(x);return d?new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())):null;};
 const dias=c=>{const d=convertirFecha(c.fechaFin);return d&&!c.vigenciaIndefinida?diferenciaDias(d,fechaHoy()):null;};
 const contacto=(c,p)=>{const g=c.intercambio||c.academico||c.empresarial||c.gubernamental||{}, pre=c.prepa||{};return p==='director'?pre.director||c.director||{}:p==='orientador'?pre.orientador||c.orientador||{}:p==='responsable'?g.responsable||{}:p==='seguimiento'?g.seguimiento||c.contacto||{}:c.contacto||{};};
 const colsContacto=(p,t)=>['nombre','cargo','correo','telefono','extension'].map(k=>[t+' — '+({nombre:'Nombre',cargo:'Cargo',correo:'Correo',telefono:'Teléfono',extension:'Extensión'}[k]),c=>{const x=contacto(c,p);return k==='cargo'?x.cargo||x.puesto:x[k];}]);
 const base=[['Folio',c=>c.id],['Institución',c=>c.institucion],['Siglas',c=>c.siglas],['Categoría',c=>nombreCategoria(c.categoria)],['Tipo de convenio',c=>c.titulo],['Tipo de beneficio',c=>c.categoria==='beneficios'?TIPOS_BENEFICIO[tipoBeneficioDe(c)]:''],['Ubicación',c=>nombreUbicacion(c.ubicacion)],['Domicilio',c=>c.domicilio?.texto||(typeof c.domicilio==='string'?c.domicilio:[c.domicilio?.calle,c.domicilio?.numero,c.domicilio?.colonia,c.domicilio?.codigoPostal,c.domicilio?.alcaldia,c.domicilio?.ciudad,c.domicilio?.estado].filter(Boolean).join(', '))],['Fecha de firma',c=>fecha(c.fechaFirma)],['Inicio de vigencia',c=>fecha(c.fechaInicio)],['Vencimiento',c=>c.vigenciaIndefinida?null:fecha(c.fechaFin)],['Días restantes',dias],['Estatus',c=>ESTADOS[obtenerEstado(c)]?.nombre||obtenerEstado(c)],['Origen',c=>c.registroLocal?(c.demostracion?'Registro local de prueba':'Registro local'):c.demostracion?'Demostración':'JSON']];
 const contactos=[...colsContacto('contacto','Contacto general'),...colsContacto('director','Director'),...colsContacto('orientador','Orientador'),...colsContacto('responsable','Responsable de beneficios'),...colsContacto('seguimiento','Seguimiento')];
 const extra=[['Página web',c=>c.beneficioWeb],['Sucursales',c=>c.beneficioSucursales],['Fecha del documento',c=>fecha(c.fechaDocumento)],['Descripción',c=>c.descripcion],['Beneficios',c=>c.beneficios],['Requisitos',c=>c.requisitos],['Beneficiarios',c=>c.beneficiarios],['Renovación',c=>c.renovacion],['Observaciones',c=>c.observaciones],['Documentos (nombres)',c=>c.documentos?.map(d=>d.nombre)],['Apartados adicionales',c=>c.apartados],['Actualización',c=>fecha(c.actualizacion)]];
 const prepa=[...['entregaPlaca','entregaCarpeta','visitaUMP','futbolInterprepas'].map((k,i)=>[['Entrega de placa','Entrega de carpeta','Visita UMP','Futbol interprepas'][i],c=>c.prepa?.actividades?.[k]??c.actividades?.[k]]),['Pláticas',c=>c.prepa?.platicas||c.platicas],['Total inscritos',c=>c.totalInscritos]];
 const gub=[['Tipo de institución',c=>c.gubernamental?.tipo],['Ámbito',c=>c.gubernamental?.ambito],...GUB_ACT.flatMap(k=>[['Actividad '+k,c=>c.gubernamental?.actividades?.[k]?.realizada],['Fecha '+k,c=>fecha(c.gubernamental?.actividades?.[k]?.fecha)],['Comentarios '+k,c=>c.gubernamental?.actividades?.[k]?.comentarios]]),['Otra actividad',c=>c.gubernamental?.otraNombre],...GUB_NIV.map(k=>['Inscritos '+k,c=>c.gubernamental?.inscritos?.[k]]),['Total inscritos',c=>{const a=GUB_NIV.map(k=>c.gubernamental?.inscritos?.[k]);return a.every(x=>x==null)?null:a.reduce((s,x)=>s+(Number(x)||0),0);}],['Otros convenios',c=>({si:'Sí',no:'No'}[c.gubernamental?.otros]||'')],['Convenios adicionales',c=>c.gubernamental?.adicionales?.map(nombreCategoria)]];
 const intercambio=[['Tipo de institución',c=>c.intercambio?.tipo],['Ámbito',c=>c.intercambio?.ambito],['País',c=>c.intercambio?.pais||c.domicilio?.pais],['Áreas de colaboración',c=>lista(c.intercambio?.areas).map(k=>INT_AREAS[k]||k).join('; ')],['Actividades',c=>lista(c.intercambio?.actividades).map(a=>[a.actividad,a.fecha,a.participantes,a.comentarios].filter(Boolean).join(' | ')).join('\n')]];
 const acad=[['Tipo de institución',c=>c.academico?.tipo],['Ámbito académico',c=>c.academico?.ambito],...ACAD_ACT.flatMap(k=>[['Actividad '+k,c=>c.academico?.actividades?.[k]?.realizada],['Fecha '+k,c=>fecha(c.academico?.actividades?.[k]?.fecha)],['Comentarios '+k,c=>c.academico?.actividades?.[k]?.comentarios]]),['Otra actividad',c=>c.academico?.otraNombre]];
 const emp=[['Razón social',c=>c.empresarial?.razonSocial],['Nombre comercial',c=>c.empresarial?.nombreComercial],['Tipo de empresa',c=>c.empresarial?.tipo],['Giro empresarial',c=>c.empresarial?.ambito],...EMP_ACT.flatMap(k=>[['Actividad '+k,c=>c.empresarial?.actividades?.[k]?.realizada],['Fecha '+k,c=>fecha(c.empresarial?.actividades?.[k]?.fecha)],['Comentarios '+k,c=>c.empresarial?.actividades?.[k]?.comentarios]]),['Otra actividad',c=>c.empresarial?.otraNombre],...GUB_NIV.map(k=>['Inscritos '+k,c=>c.empresarial?.inscritos?.[k]]),['Total inscritos',c=>{const a=GUB_NIV.map(k=>c.empresarial?.inscritos?.[k]);return a.every(x=>x==null)?null:a.reduce((s,x)=>s+(Number(x)||0),0);}],['Otros convenios',c=>({si:'Sí',no:'No'}[c.empresarial?.otros]||'')],['Convenios adicionales',c=>c.empresarial?.adicionales?.map(nombreCategoria)]];
 function seleccion(){const cat=el('categoria').value,ubi=el('alcaldia').value,est=el('estado').value,orden=el('orden').value;return convenios.filter(c=>(incluirEnReportes(c)||el('demo').checked)&&(cat==='todos'||c.categoria===cat)&&(ubi==='todos'||c.ubicacion===ubi)&&(est==='todos'||obtenerEstado(c)===est)).sort((a,b)=>{const n=a.institucion.localeCompare(b.institucion,'es');if(orden==='nombre')return n;if(orden==='categoria')return nombreCategoria(a.categoria).localeCompare(nombreCategoria(b.categoria),'es')||n;const x=dias(a),y=dias(b);return x==null?(y==null?n:1):y==null?-1:(orden==='vencimiento-desc'?y-x:x-y)||n;});}
 let ocupado=false, tipoSeleccionado='general';
 const nombres={general:'Reporte general',completo:'Base de datos completa',vencimientos:'Reporte de vencimientos'};
 function seleccionarTipo(tipo){if(!tipos.includes(tipo)||ocupado)return;tipoSeleccionado=tipo;document.querySelectorAll('#reportes [data-reporte-tipo]').forEach(b=>{const activo=b.dataset.reporteTipo===tipo;b.classList.toggle('seleccionado',activo);b.setAttribute('aria-pressed',String(activo));});escribir('reportes-tipo-seleccionado',nombres[tipo]);}
 function controles(){const desactivado=ocupado||!datosCargados||!seleccion().length||!window.ExcelJS;for(const t of tipos)deshabilitar('exportar-'+t,desactivado);deshabilitar('reportes-generar',desactivado);mostrar('reportes-progreso',ocupado);document.querySelectorAll('#reportes [data-reporte-tipo], #form-exportacion select, #form-exportacion input').forEach(b=>b.disabled=ocupado);}

 function actualizar(){if(!el('resultado'))return;const n=seleccion().length;controles(); if(!ocupado)el('resultado').textContent=!window.ExcelJS?'No se cargó ExcelJS. Revisa tu conexión y recarga la página.':!datosCargados?'Esperando la carga de convenios…':`${n} convenios disponibles para exportar.`;}
 function hoja(lib,nombre,cols,items){const h=lib.addWorksheet(nombre,{views:[{state:'frozen',ySplit:1}]});h.columns=cols.map(([header])=>({header,width:Math.min(44,Math.max(18,header.length+3))}));const head=h.getRow(1);head.height=30;head.eachCell(c=>{c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF0C2B60'}};c.font={bold:true,color:{argb:'FFFFFFFF'}};c.alignment={vertical:'middle',wrapText:true};});for(const item of items){const r=h.addRow(cols.map(([,fn])=>{const v=fn(item);return v instanceof Date||typeof v==='number'?v:texto(v).slice(0,32767);}));r.eachCell((c,i)=>{c.alignment={vertical:'top',wrapText:true};if(c.value instanceof Date)c.numFmt='dd/mm/yyyy';if(cols[i-1][0]==='Estatus'){const color={vigente:'FFE2F3E7','por-vencer':'FFFFE9AE',vencido:'FFFADADA',pendiente:'FFE5EAF5',indefinido:'FFE7E7E7'}[obtenerEstado(item)]||'FFF2F2F2';c.fill={type:'pattern',pattern:'solid',fgColor:{argb:color}};c.font={bold:true};}});}h.autoFilter={from:{row:1,column:1},to:{row:Math.max(1,h.rowCount),column:cols.length}};return h;}
 async function descargar(tipo){if(ocupado||!datosCargados||!tipos.includes(tipo))return;const items=seleccion();if(!items.length||!window.ExcelJS)return;seleccionarTipo(tipo);ocupado=true;actualizar();el('resultado').textContent='Generando archivo Excel…';try{await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));const lib=new window.ExcelJS.Workbook();lib.creator='Universidad Motolinía del Pedregal';const general=[...base,...contactos,['Observaciones',c=>c.observaciones]];if(tipo==='vencimientos'){hoja(lib,'Vencimientos',[...base,...contactos,['Renovación',c=>c.renovacion],['Observaciones',c=>c.observaciones]],items);}else{hoja(lib,'General',general,items);if(tipo==='completo'){for(const k of Object.keys(CATEGORIAS)){const subset=items.filter(c=>c.categoria===k);if(!subset.length)continue;hoja(lib,nombreCategoria(k).slice(0,31),[...base,...contactos,...extra,...(k==='prepas-semillero'?prepa:k==='gubernamentales'?gub:k==='empresariales'?emp:k==='academico'?acad:k==='intercambio'?intercambio:[])],subset);}}}const buffer=await lib.xlsx.writeBuffer();const url=URL.createObjectURL(new Blob([buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));const a=document.createElement('a');a.href=url;a.download=`UMP-convenios-${tipo}-${sumarDias(fechaHoy(),0)}.xlsx`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);el('resultado').textContent=`Archivo generado: ${items.length} convenios.`;}catch(e){console.error(e);el('resultado').textContent='No se pudo generar el Excel. Revisa la consola del navegador.';}finally{ocupado=false;controles();}}
 const anterior=actualizarIndicadores;actualizarIndicadores=function(){anterior();actualizar();};
 document.addEventListener('DOMContentLoaded',()=>{const form=elemento('form-exportacion');if(!form)return;form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('change',actualizar);for(const t of tipos)elemento('exportar-'+t).addEventListener('click',()=>descargar(t));document.querySelectorAll('#reportes [data-reporte-tipo]').forEach(b=>b.addEventListener('click',()=>seleccionarTipo(b.dataset.reporteTipo)));escuchar('reportes-generar','click',()=>descargar(tipoSeleccionado));seleccionarTipo('general');actualizar();});
})();

/* Beneficios a la comunidad UMP */
const TIPOS_BENEFICIO = Object.freeze({entretenimiento:'Entretenimiento','salud-belleza':'Salud y belleza',comida:'Comida','viajes-turismo':'Viajes y turismo',otros:'Otros'});
let tipoBeneficioActual='otros';
function tipoBeneficioDe(c){return Object.hasOwn(TIPOS_BENEFICIO,c.tipoBeneficio)?c.tipoBeneficio:'otros';}
function actualizarRegistroBeneficio(){
 const panel=elemento('registro-tipo-beneficio-contenedor'), campo=elemento('registro-tipo-beneficio');
 if(!panel||!campo)return;
 const visible=elemento('registro-categoria').value==='beneficios';
 panel.hidden=!visible; campo.disabled=!visible; campo.required=visible;
 const form=elemento('form-registro-convenio');
 for(const nodo of form.querySelectorAll('[data-ocultar-beneficio]')) {
   nodo.hidden=false;
   for(const el of nodo.querySelectorAll('input,select,textarea')) el.disabled=!!el.closest('#registro-datos-generales[hidden]');
 }
 elemento('registro-beneficio-aviso').hidden=!visible;
 const extra=elemento('registro-beneficio-extra'); extra.hidden=!visible;
 extra.querySelectorAll('input').forEach(el=>el.disabled=!visible);
 const ubi=elemento('registro-alcaldia'); ubi.required=true;
 form.querySelector('label[for="registro-alcaldia"]').textContent='Alcaldía o ubicación *';
 form.querySelector('label[for="registro-nombre"]').textContent=visible?'Nombre del establecimiento *':'Nombre de la institución *';
 elemento('registro-ubicacion-adicional').hidden=false;
 elemento('registro-municipio').disabled=elemento('registro-ubicacion-adicional').hidden;
 elemento('registro-beneficios').required=visible;
 if(visible) elemento('registro-pendiente').checked=false;
}
function seleccionarTipoBeneficio(tipo){
 if(!Object.hasOwn(TIPOS_BENEFICIO,tipo))return;
 categoriaSeleccionada='beneficios'; tipoBeneficioActual=tipo;
 elemento('beneficios-buscar').value=''; elemento('beneficios-ubicacion').value='todos';
 cambiarSeccion('beneficios-listado');
}
function mostrarListadoBeneficios(){
 const tabla=elemento('beneficios-tabla'); if(!tabla)return;
 const q=normalizar(elemento('beneficios-buscar').value), u=elemento('beneficios-ubicacion').value;
 const items=convenios.filter(c=>c.categoria==='beneficios'&&tipoBeneficioDe(c)===tipoBeneficioActual&&(u==='todos'||c.ubicacion===u)&&normalizar(c.institucion+' '+c.siglas).includes(q)).sort((a,b)=>a.institucion.localeCompare(b.institucion,'es'));
 const iconos={entretenimiento:'fa-film','salud-belleza':'fa-spa',comida:'fa-utensils','viajes-turismo':'fa-plane',otros:'fa-ellipsis'};
 document.querySelectorAll('#beneficios-listado .beneficio-pestana').forEach(btn=>{const activo=btn.dataset.beneficio===tipoBeneficioActual;btn.classList.toggle('activo',activo);btn.setAttribute('aria-pressed',String(activo));});
 escribir('beneficios-listado-titulo',TIPOS_BENEFICIO[tipoBeneficioActual]);
 escribir('beneficios-contador',items.length+' instituciones');
 tabla.innerHTML=items.map(c=>{
  const tipo=tipoBeneficioDe(c), contacto=c.contacto||{};
  const beneficio=(c.beneficios||[]).map(b=>typeof b==='string'?b:[b.porcentaje,b.titulo||b.nombre,b.descripcion].filter(Boolean).join(' ')).filter(Boolean).join(' · ');
  const comentarios=[c.beneficioWeb,c.beneficioSucursales,c.observaciones,...(c.requisitos||[]).map(r=>typeof r==='string'?r:r.descripcion||r.titulo||'')].filter(Boolean).join(' · ');
  return `<tr><td><div class="institucion-listado">${generarLogoListado(c)}<div><strong>${escapar(c.institucion)}</strong>${c.demostracion?'<small class="etiqueta-demostracion">'+(c.registroLocal?'Registro local':'Ejemplo demostrativo')+'</small>':''}</div></div></td>
  <td><span class="beneficio-etiqueta" data-tipo="${tipo}"><i class="fa-solid ${iconos[tipo]}" aria-hidden="true"></i>${escapar(TIPOS_BENEFICIO[tipo])}</span></td>
  <td>${escapar(beneficio||'Sin información registrada')}</td>
  <td><div class="beneficio-vigencia"><i class="fa-solid fa-calendar-days" aria-hidden="true"></i>${escapar(fechaVencimiento(c))}${generarEstado(c)}</div></td>
  <td><div class="beneficio-informacion"><div><i class="fa-solid fa-phone" aria-hidden="true"></i>${escapar([contacto.telefono,contacto.extension?'Ext. '+contacto.extension:''].filter(Boolean).join(' ')||'Sin teléfono registrado')}</div><div><i class="fa-solid fa-envelope" aria-hidden="true"></i>${escapar(contacto.correo||'Sin correo registrado')}</div><div><i class="fa-solid fa-circle-info" aria-hidden="true"></i>${escapar(comentarios||'Sin comentarios registrados')}</div><div class="acciones-listado"><button type="button" class="btn-accion btn-consultar" data-consultar="${escapar(c.id)}" aria-label="Consultar convenio"><i class="fa-regular fa-eye" aria-hidden="true"></i></button>${botonEditarConvenio(c)}</div></div></td></tr>`;
 }).join('');
 elemento('beneficios-sin-resultados').hidden=items.length>0;
}
document.addEventListener('DOMContentLoaded',()=>{
 const nuevo=elemento('beneficios-nuevo'), filtro=elemento('beneficios-ubicacion'); if(!nuevo||!filtro)return;
 for(const [k,n] of Object.entries(UBICACIONES))if(k!=='todos')filtro.add(new Option(n,k));
 filtro.addEventListener('change',mostrarListadoBeneficios);
 elemento('beneficios-buscar').addEventListener('input',mostrarListadoBeneficios);
 nuevo.disabled=false;
 nuevo.addEventListener('click',()=>{
  cambiarSeccion('registro');
  elemento('form-registro-convenio').reset();
  setTimeout(()=>{const c=elemento('registro-categoria');c.value='beneficios';c.dispatchEvent(new Event('change',{bubbles:true}));},0);
 });
 actualizarRegistroBeneficio();
 setInterval(()=>{if(seccionActual==='beneficios-listado')mostrarListadoBeneficios();},60000);
});



function actualizarAcadRegistro(){const panel=elemento("registro-datos-academico");if(!panel)return;const visible=elemento("registro-categoria").value==="academico";panel.hidden=!visible;panel.querySelectorAll("input,select,textarea").forEach(el=>el.disabled=!visible);}
function abrirDetalleAcademico(c){
 const g=c.academico||{}, d=c.domicilio||{};
 const poner=(k,x)=>escribir('acad-'+k,x===null||x===undefined||x===''?'—':String(x));
 poner('institucion',c.institucion); poner('firma',formatearFecha(c.fechaFirma)); poner('vencimiento',fechaVencimiento(c));
 poner('tipo',g.tipo); poner('ambito',g.ambito); poner('descripcion',c.descripcion);
 poner('direccion',typeof d==='string'?d:[d.calle,d.numero].filter(Boolean).join(' ')); poner('colonia',d.colonia); poner('cp',d.codigoPostal); poner('alcaldia',d.alcaldia||nombreUbicacion(c.ubicacion)); poner('ciudad',d.ciudad);
 for(const t of ['responsable','seguimiento']) for(const k of ['nombre','puesto','correo','telefono']) poner(t+'-'+k,g[t]?.[k] ?? (t==='seguimiento'?c.contacto?.[k==='puesto'?'cargo':k]:undefined));
 for(const k of ACAD_ACT){const a=g.actividades?.[k]; poner('actividad-'+k+'-estado',a?a.realizada?'☑':'☐':'—'); poner('actividad-'+k+'-fecha',a?.fecha?formatearFecha(a.fecha):''); poner('actividad-'+k+'-comentarios',[k==='otra'?g.otraNombre:'',a?.comentarios].filter(Boolean).join(' — '));}
 for(const k of ['beneficios','requisitos','beneficiarios','renovacion']){const ul=elemento('acad-'+k);ul.replaceChildren();for(const x of c[k]?.length?c[k]:['Sin información registrada.']){const li=document.createElement('li');li.textContent=typeof x==='string'?x:[x.porcentaje,x.titulo||x.nombre,x.descripcion].filter(Boolean).join(' — ');ul.append(li);}}
 poner('observaciones',c.observaciones); elemento('acad-aviso-demostracion').hidden=!c.demostracion;
 elemento('acad-editar').hidden=!esConvenioEditable(c); elemento('acad-regresar').onclick=regresarDetalle;
 const pdf=elemento('acad-ver-pdf'); pdf.disabled=!c.documentos?.length; pdf.onclick=()=>abrirPDF(c.id);
 cambiarSeccion('detalle-academico'); actualizarVigenciaDetalle();
}
/* Intercambio: ficha, registro y actividades. */
const INT_AREAS={estudiantil:'Movilidad estudiantil',docente:'Movilidad docente',estancias:'Estancias académicas',proyectos:'Proyectos colaborativos',otras:'Otras actividades'};
const INT_CAMPOS=['actividad','fecha','participantes','comentarios'];
let actividadesInt=[], indiceInt=-1;
function campoInt(k){return elemento('registro-int-'+k);}
function contactoInt(t){return Object.fromEntries(['nombre','puesto','correo','telefono'].map(k=>[k,campoInt(t+'-'+k)?.value.trim()||'']));}
function limpiarActividadInt(){indiceInt=-1;for(const k of INT_CAMPOS)campoInt(k).value='';campoInt('agregar-actividad').textContent='Agregar actividad';}
function pintarActividadesInt(){
 const tbody=campoInt('actividades-lista'); if(!tbody)return; tbody.replaceChildren();
 if(!actividadesInt.length){tbody.innerHTML='<tr><td colspan="5">Sin actividades registradas.</td></tr>';return;}
 actividadesInt.forEach((a,i)=>{const tr=document.createElement('tr');for(const k of INT_CAMPOS){const td=document.createElement('td');td.textContent=a[k]||'—';tr.append(td);}const td=document.createElement('td');for(const accion of ['Editar','Quitar']){const b=document.createElement('button');b.type='button';b.className='btn btn-secundario';b.textContent=accion;b.onclick=()=>{if(accion==='Editar'){indiceInt=i;for(const k of INT_CAMPOS)campoInt(k).value=a[k]||'';campoInt('agregar-actividad').textContent='Actualizar actividad';}else{actividadesInt.splice(i,1);limpiarActividadInt();pintarActividadesInt();}};td.append(b);}tr.append(td);tbody.append(tr);});
}
function cargarIntRegistro(r){const g=r.intercambio||{};for(const k of ['tipo','ambito','pais'])campoInt(k).value=g[k]|| (k==='pais'?r.domicilio?.pais||'':'');for(const t of ['responsable','seguimiento'])for(const k of ['nombre','puesto','correo','telefono'])campoInt(t+'-'+k).value=g[t]?.[k]||'';for(const k of Object.keys(INT_AREAS))campoInt('area-'+k).checked=lista(g.areas).includes(k);actividadesInt=lista(g.actividades).map(a=>({...a}));limpiarActividadInt();pintarActividadesInt();}
function actualizarIntRegistro(){const panel=elemento('registro-datos-intercambio');if(!panel)return;const visible=valor('registro-categoria')==='intercambio';panel.hidden=!visible;panel.querySelectorAll('input,button,select,textarea').forEach(el=>el.disabled=!visible);}
document.addEventListener('DOMContentLoaded',()=>{const b=campoInt('agregar-actividad');if(!b)return;b.onclick=()=>{const a=Object.fromEntries(INT_CAMPOS.map(k=>[k,campoInt(k).value.trim()]));if(!a.actividad){campoInt('actividad').focus();return;}if(indiceInt>=0)actividadesInt[indiceInt]=a;else actividadesInt.push(a);limpiarActividadInt();pintarActividadesInt();};const cancelar=document.createElement('button');cancelar.type='button';cancelar.className='btn btn-secundario';cancelar.textContent='Cancelar actividad';cancelar.onclick=limpiarActividadInt;b.after(cancelar);actualizarIntRegistro();pintarActividadesInt();});
function abrirDetalleIntercambio(c){
 const g=c.intercambio||{},d=c.domicilio||{};const poner=(k,x)=>escribir('int-'+k,textoDisponible(x));
 poner('institucion',c.institucion);poner('firma',formatearFecha(c.fechaFirma));poner('vencimiento',fechaVencimiento(c));poner('tipo',g.tipo);poner('ambito',g.ambito);poner('descripcion',c.descripcion);poner('direccion',typeof d==='string'?d:[d.calle,d.numero].filter(Boolean).join(' '));poner('colonia',d.colonia);poner('cp',d.codigoPostal);poner('ciudad',d.ciudad);poner('pais',g.pais||d.pais);
 for(const t of ['responsable','seguimiento'])for(const k of ['nombre','puesto','correo','telefono'])poner(t+'-'+k,g[t]?.[k]??(t==='seguimiento'?c.contacto?.[k==='puesto'?'cargo':k]:undefined));
 for(const k of Object.keys(INT_AREAS)){const el=elemento('int-area-'+k);const activo=lista(g.areas).includes(k);el.classList.toggle('activo',activo);el.classList.toggle('inactivo',!activo);el.title=activo?'Área seleccionada':'Área no seleccionada';}
 const tbody=elemento('int-actividades-lista');tbody.replaceChildren();if(!lista(g.actividades).length)tbody.innerHTML='<tr><td colspan="4">Sin actividades registradas.</td></tr>';else for(const a of g.actividades){const tr=document.createElement('tr');for(const k of INT_CAMPOS){const td=document.createElement('td');td.textContent=a[k]||'—';tr.append(td);}tbody.append(tr);}
 for(const k of ['beneficios','requisitos','beneficiarios','renovacion']){const ul=elemento('int-'+k);if(!ul)continue;ul.replaceChildren();for(const x of c[k]?.length?c[k]:['Sin información registrada.']){const li=document.createElement('li');li.textContent=typeof x==='string'?x:[x.porcentaje,x.titulo||x.nombre,x.descripcion].filter(Boolean).join(' — ');ul.append(li);}}
 poner('observaciones',c.observaciones);mostrar('int-aviso-demostracion',c.demostracion);mostrar('int-editar',esConvenioEditable(c));elemento('int-regresar').onclick=regresarDetalle;const pdf=elemento('int-ver-pdf');pdf.disabled=!c.documentos?.length;pdf.onclick=()=>abrirPDF(c.id);cambiarSeccion('detalle-intercambio');actualizarVigenciaDetalle();
}


/* INICIO, CONSULTA GEOGRÁFICA Y ASISTENTE VIRTUAL */
let ubicacionGeneral = 'todos';
const registrosConsultaInicio = () => convenios.filter(c => !c.demostracion || c.registroLocal === true);
function pintarUbicacionGeneral(){
 const tabla=elemento('ubicaciones-resultados-tabla'); if(!tabla)return;
 const q=normalizar(valor('ubicaciones-resultados-buscar'));
 const items=convenios.filter(c=>(CONFIG.mostrarDemostraciones || !c.demostracion || c.registroLocal === true)).filter(c=>(ubicacionGeneral==='todos'||c.ubicacion===ubicacionGeneral)&&normalizar(c.institucion+' '+c.siglas).includes(q)).sort((a,b)=>a.institucion.localeCompare(b.institucion,'es'));
 escribir('ubicaciones-resultados-titulo',nombreUbicacion(ubicacionGeneral));
 escribir('ubicaciones-resultados-total',items.length+' convenios encontrados');
 tabla.innerHTML=items.map(c=>`<tr><td><div class="institucion-listado">${generarLogoListado(c)}<div><strong>${escapar(c.institucion)}</strong>${c.demostracion?(c.registroLocal?'<small>Registro de prueba</small>':'<small>Ejemplo demostrativo</small>'):''}</div></div></td><td>${escapar(nombreCategoria(c.categoria))}</td><td>${escapar(fechaVencimiento(c))}</td><td>${generarEstado(c)}</td><td><div class="acciones-listado"><button type="button" class="btn-accion" data-consultar="${escapar(c.id)}" aria-label="Consultar convenio"><i class="fa-regular fa-eye" aria-hidden="true"></i></button>${botonEditarConvenio(c)}</div></td></tr>`).join('')||'<tr><td colspan="5">No hay convenios registrados para esta búsqueda.</td></tr>';
}
document.addEventListener('DOMContentLoaded',()=>{
 const mensajes=['¡Bienvenido!','Conectamos instituciones','Creamos oportunidades'];
 let slide=0, pausa=matchMedia('(prefers-reduced-motion: reduce)').matches, encima=false;
 const banner=elemento('inicio')?.querySelector('.inicio-banner');
 function pintarSlide(n){slide=(n+mensajes.length)%mensajes.length;escribir('inicio-banner-titulo',mensajes[slide]);$$('[data-inicio-slide]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.inicioSlide)===slide)));}
 function pintarPausa(){const b=elemento('inicio-pausa');if(!b)return;b.setAttribute('aria-label',pausa?'Reanudar animación':'Pausar animación');b.innerHTML=`<i class="fa-solid fa-${pausa?'play':'pause'}"></i>`;}
 escuchar('inicio-anterior','click',()=>pintarSlide(slide-1)); escuchar('inicio-siguiente','click',()=>pintarSlide(slide+1)); escuchar('inicio-pausa','click',()=>{pausa=!pausa;pintarPausa();});
 $$('[data-inicio-slide]').forEach(b=>b.addEventListener('click',()=>pintarSlide(Number(b.dataset.inicioSlide))));
 banner?.addEventListener('mouseenter',()=>encima=true);banner?.addEventListener('mouseleave',()=>encima=false);pintarPausa();
 setInterval(()=>{if(!pausa&&!encima&&!document.hidden&&seccionActual==='inicio'&&!banner?.contains(document.activeElement))pintarSlide(slide+1);},5000);
 $$('[data-ubicacion-general]').forEach(b=>b.addEventListener('click',()=>{ubicacionGeneral=b.dataset.ubicacionGeneral;asignarValor('ubicaciones-resultados-buscar','');cambiarSeccion('ubicaciones-resultados');}));
 escuchar('ubicaciones-resultados-buscar','input',pintarUbicacionGeneral);
});
/* HISTORIAL GLOBAL DE NAVEGACIÓN DEL PORTAL — History API */
let historialDespuesDeNavegar = () => {};
(() => {
    let actual = null, restaurando = false;
    const campos = ['buscar-convenio','filtro-categoria','filtro-estado','filtro-ubicacion','buscar-institucion-ubicacion','filtro-ubicacion-categoria','ubicaciones-resultados-buscar','beneficios-buscar','beneficios-ubicacion','buscar-documento'];
    const capturar = () => ({umpHistorial:1, seccion:seccionActual,
        categoria:categoriaSeleccionada, ubicacion:ubicacionSeleccionada,
        general:ubicacionGeneral, beneficio:tipoBeneficioActual,
        institucion:institucionActual, convenio:convenioSeleccionado?.id || '',
        anterior:seccionAnterior, pagina:paginaActual, paginaUbicacion,
        vista:vistaActual, filtros:Object.fromEntries(campos.filter(id=>elemento(id)).map(id=>[id,valor(id)]))});
    const ruta = s => JSON.stringify([s.seccion,s.seccion==='convenios'?s.categoria:'',s.seccion==='convenios'?s.ubicacion:'',s.seccion==='ubicaciones-resultados'?s.general:'',s.seccion==='beneficios-listado'?s.beneficio:'',s.seccion==='detalle-institucion'?s.institucion:'',(s.seccion.startsWith('detalle-')&&s.seccion!=='detalle-institucion'||s.seccion==='ficha-prepa')?s.convenio:'']);
    function guardar(nuevo, agregar) {
        try { const url = new URL(location.href);
            url.hash = nuevo.seccion === 'inicio' ? '' : nuevo.seccion + (nuevo.seccion === 'convenios' ? '/' + encodeURIComponent(nuevo.categoria) : nuevo.seccion === 'ubicaciones-resultados' ? '/' + encodeURIComponent(nuevo.general) : nuevo.seccion === 'beneficios-listado' ? '/' + encodeURIComponent(nuevo.beneficio) : '');
            history[agregar?'pushState':'replaceState'](nuevo,'',url); actual=nuevo; }
        catch(e){ console.warn('Historial UMP:',e); }
    }
    historialDespuesDeNavegar = function() {
        if (restaurando) return;
        const nuevo = capturar();
        guardar(nuevo, !!actual && ruta(actual) !== ruta(nuevo));
    };
    function actualizar(){if(!restaurando&&actual&&actual.seccion===seccionActual)guardar(capturar(),false);}
    document.addEventListener('input',e=>{if(campos.includes(e.target.id))queueMicrotask(actualizar);});
    document.addEventListener('change',e=>{if(campos.includes(e.target.id))queueMicrotask(actualizar);});
    document.addEventListener('click',()=>queueMicrotask(actualizar));
    window.addEventListener('popstate',e=>{
        const s=e.state;
        if(!s||s.umpHistorial!==1||!elemento(s.seccion))return;
        restaurando=true;
        try {
            categoriaSeleccionada=s.categoria; ubicacionSeleccionada=s.ubicacion;
            ubicacionGeneral=s.general; tipoBeneficioActual=s.beneficio;
            institucionActual=s.institucion; paginaActual=s.pagina; paginaUbicacion=s.paginaUbicacion;
            for(const [id,v] of Object.entries(s.filtros||{}))asignarValor(id,v);
            vistaActual=s.vista==='tarjetas'?'tarjetas':'tabla';
            mostrar('vista-tarjetas',vistaActual==='tarjetas'); mostrar('vista-tabla',vistaActual==='tabla');
            $$('.btn-vista').forEach(b=>b.classList.toggle('activo',b.dataset.vista===vistaActual));
            if(s.seccion==='ficha-prepa'&&!s.convenio){convenioSeleccionado=null;seccionAnterior='registro';cambiarSeccion('registro');}
            else if(s.seccion.startsWith('detalle-')&&s.seccion!=='detalle-institucion'||s.seccion==='ficha-prepa'){
                const c=convenios.find(x=>String(x.id)===String(s.convenio));
                if(c){if(s.seccion==='ficha-prepa'){seccionAnterior=s.anterior;convenioSeleccionado=c;abrirDetallePrepa(c);}else{abrirDetalle(c.id);seccionAnterior=s.anterior;}}
                else {convenioSeleccionado=null;cambiarSeccion('consulta');}
            }else{convenioSeleccionado=null;seccionAnterior=s.anterior;cambiarSeccion(s.seccion);}
            actualizarRuta();
        } finally {restaurando=false;actual=capturar();}
    });
})();
/* Animación de indicadores del Centro de Reportes: cifras reales, sin datos simulados. */
(() => {
 const ids=['total-convenios','total-vigentes','total-por-vencer','total-vencidos','total-pendientes','total-sin-vigencia'];
 let frame=0;
 const original=cambiarSeccion;
 cambiarSeccion=function(id){
   original(id);
   cancelAnimationFrame(frame);
   if(seccionActual!=='reportes'||!datosCargados||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const cifras=ids.map(id=>({el:elemento(id),n:Number(elemento(id)?.textContent)||0})).filter(x=>x.el);
   const inicio=performance.now();
   function animar(ahora){if(seccionActual!=='reportes')return;const p=Math.min(1,(ahora-inicio)/650);for(const {el,n} of cifras)el.textContent=String(Math.round(n*(1-Math.pow(1-p,3))));if(p<1)frame=requestAnimationFrame(animar);}
   frame=requestAnimationFrame(animar);
 };
})();


/* Directorio de alianzas: utiliza el mismo criterio que los reportes. */
(() => {
    const original = actualizarIndicadores;
    const objetivos = new WeakMap();
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
    function contador(el, n) {
        if (!el) return;
        const previo = objetivos.get(el);
        if (previo && previo.n === n) {
            if (!previo.frame) el.textContent = String(n).padStart(2, '0');
            return;
        }
        if (previo) cancelAnimationFrame(previo.frame);
        const estado = {n, frame: 0};
        objetivos.set(el, estado);
        const pintar = v => { el.textContent = String(v).padStart(2, '0'); };
        if (reducir.matches || seccionActual !== 'reportes' || n === 0) { pintar(n); return; }
        const inicio = performance.now();
        pintar(0);
        function paso(t) {
            const p = Math.min(1, (t - inicio) / 650);
            pintar(Math.round(n * (1 - Math.pow(1-p, 3))));
            estado.frame = p < 1 ? requestAnimationFrame(paso) : 0;
        }
        estado.frame = requestAnimationFrame(paso);
    }
    actualizarIndicadores = function() {
        original();
        const registros = convenios.filter(incluirEnReportes);
        contador(elemento('alianzas-total'), registros.length);
        for (const [clave, categoria] of Object.entries(CATEGORIAS)) {
            const el = elemento(categoria.contador);
            const fila = el?.closest('.alianzas-fila');
            if (!fila) continue;
            const n = registros.filter(c => c.categoria === clave).length;
            fila.classList.toggle('con-registros', n > 0);
            const detalle = fila.querySelector('.alianzas-detalle');
            if (detalle) detalle.textContent = n === 0 ? 'Sin convenios registrados en esta categoría.' : `${n} ${n === 1 ? 'convenio registrado' : 'convenios registrados'} en esta categoría.`;
            contador(el, n);
        }
    };
    const navegar = cambiarSeccion;
    cambiarSeccion = function(id) {
        if (id === 'reportes' && seccionActual !== 'reportes') {
            document.querySelectorAll('#reportes .alianzas-contador, #alianzas-total').forEach(el => {
                const anterior = objetivos.get(el);
                if (anterior) cancelAnimationFrame(anterior.frame);
                objetivos.delete(el);
            });
        }
        return navegar(id);
    };
})();
/* Apartados de captura permanentemente abiertos. */
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('details[data-registro-permanente]').forEach(d=>{d.open=true;d.querySelector('summary')?.addEventListener('click',e=>e.preventDefault());d.addEventListener('toggle',()=>{if(!d.open)d.open=true;});});
});