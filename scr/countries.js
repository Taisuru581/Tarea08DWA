const API_KEY = "rc_live_6288c60f3dbb47aea389f284bd1d8f08"; 
const URL_PAISES = "https://api.restcountries.com/countries/v5";

// 1. fetch pide los datos. await espera a que lleguen.
async function consultarAPI(ruta) {
    if (!API_KEY.trim()) {
        throw new Error("Completá API_KEY en scr/countries.js y recargá la página.");
    }

    const respuesta = await fetch(URL_PAISES + ruta, {
        headers: { Authorization: "Bearer " + API_KEY.trim() }
    });

    // Primero comprobamos si hubo un error, porque el error 429 llega como texto.
    if (!respuesta.ok) {
        throw new Error("No se pudo consultar REST Countries. Error " + respuesta.status);
    }

    const json = await respuesta.json();
    if (json.data._demo || json.data.objects.length === 0) {
        throw new Error("Faltan datos de países. Revisá que uses tu clave personal.");
    }
    return json.data;
}

// 2. Llenar el select de nacionalidad con los países de todas las páginas.
async function cargarNacionalidades(codigoGuardado) {
    const lista = document.getElementById("nacionalidad");
    const camposAPI = "codes.alpha_3,codes.alpha_2,names.translations.spa.common";
    const nombres = new Intl.DisplayNames(["es"], { type: "region" });
    let offset = 0; // Cantidad de países que ya leímos.
    let datos;

    lista.innerHTML = "";
    do {
        datos = await consultarAPI("?limit=100&offset=" + offset + "&response_fields=" + camposAPI);

        for (const pais of datos.objects) {
            const codigo = pais.codes.alpha_3;
            // Si falta la traducción, el navegador la busca con el código de dos letras.
            let nombre = pais.names?.translations?.spa?.common;
            if (!nombre) {
                nombre = nombres.of(pais.codes.alpha_2);
            }

            // El usuario ve Costa Rica y el programa recibe CRI.
            lista.add(new Option(nombre, codigo));
        }

        offset = offset + datos.objects.length;
    } while (datos.meta.more); // Repetir mientras queden páginas.

    lista.value = codigoGuardado;
    if (!lista.value) {
        lista.value = "CRI";
    }
    lista.disabled = false;
}

// 3. Al calcular, consultar la región del país elegido.
async function obtenerRegion(codigo) {
    const datos = await consultarAPI("/codes.alpha_3/" + codigo + "?response_fields=region");
    const region = datos.objects[0].region;
    if (!region) {
        throw new Error("No se encontró la región del país.");
    }
    return region;
}
