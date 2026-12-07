const formulario = document.getElementById("cotizacion");
const campos = formulario.elements; // Permite usar campos.seguro, campos.dias, etc.
const mensaje = document.getElementById("mensaje");
const clave = "bestCarRental.cotizacion";
let cotizacion = null;

// 1. El id identifica el seguro. El value contiene su precio diario.
function MensajeTipoSeguro() {
    const seguro = campos.seguro.selectedOptions[0]; // Opción elegida en el select.
    let cobertura;

    if (seguro.id === "PBO") {
        cobertura = "Cubre daños al vehículo rentado y a vehículos de terceros en un accidente de tránsito.";
    } else if (seguro.id === "PED") {
        cobertura = "Incluye PBO y cubre daños a propiedades de terceros, incendio e inundaciones.";
    } else {
        cobertura = "Incluye PED y cubre los gastos médicos de los ocupantes del vehículo.";
    }

    alert(seguro.text + "\n" + cobertura + "\nPrecio diario: $" + seguro.value);
}

// 2. Primero se descuenta por días y después por región.
// Probá en la consola calcularMontos(3, 10.45, 5.45, "Americas").
// Esperá una tarifa diaria de $15.90 y un total de $42.93.
function calcularMontos(dias, precioVehiculo, precioSeguro, region) {
    // Usamos centavos para evitar errores con decimales. $15.90 son 1590 centavos.
    let tarifa = Math.round((precioVehiculo + precioSeguro) * 100);

    if (dias >= 120) {
        tarifa = tarifa - tarifa * 0.25;
    } else if (dias > 30) {
        tarifa = tarifa - tarifa * 0.15;
    }

    let total = tarifa * dias;
    if (region === "Americas" || region === "Europe") {
        total = total - total * 0.10;
    } else if (region === "Africa") {
        total = total - total * 0.05;
    }

    // Redondeamos al final y volvemos a dólares.
    return {
        tarifaDiaria: Math.round(tarifa) / 100,
        totalPagar: Math.round(total) / 100
    };
}

function mostrarResultados() {
    campos.dias.value = cotizacion.dias;
    campos.td.value = "$" + cotizacion.tarifaDiaria.toFixed(2);
    campos.totalPagar.value = "$" + cotizacion.totalPagar.toFixed(2);
}

// Si se cambia un dato, hay que calcular de nuevo antes de guardar.
function limpiarResultados() {
    cotizacion = null;
    campos.dias.value = "";
    campos.td.value = "";
    campos.totalPagar.value = "";
    campos.btnGuardar.disabled = true;
    if (!campos.nacionalidad.disabled) mensaje.textContent = "";
}

// 3. El botón Calcular envía el formulario.
async function calcular(evento) {
    evento.preventDefault(); // Evita que el navegador recargue la página.
    limpiarResultados();

    // valueAsNumber permite restar las fechas en milisegundos.
    const retiro = campos.fechaRetiro.valueAsNumber;
    const devolucion = campos.fechadevolucion.valueAsNumber;
    const milisegundosPorDia = 24 * 60 * 60 * 1000;
    const dias = (devolucion - retiro) / milisegundosPorDia;

    if (isNaN(dias) || dias < 3 || dias > 365) {
        alert("Seleccioná las dos fechas. El alquiler debe durar entre 3 y 365 días.");
        return;
    }

    formulario.inert = true; // Evita cambios mientras se consulta la región.
    try {
        const region = await obtenerRegion(campos.nacionalidad.value);
        // Number evita que JavaScript una los precios como texto al sumarlos.
        const precioVehiculo = Number(campos.tipoVehiculo.value);
        const precioSeguro = Number(campos.seguro.value);

        cotizacion = calcularMontos(dias, precioVehiculo, precioSeguro, region);
        cotizacion.dias = dias;
        cotizacion.region = region;
        mostrarResultados();
        campos.btnGuardar.disabled = false;
    } catch (error) {
        mensaje.textContent = error.message;
    }
    formulario.inert = false;
}

// 4. stringify convierte el objeto en texto para guardarlo en el navegador.
function guardarCotizacion() {
    // Agregamos a los resultados los datos que eligió el cliente.
    cotizacion.fechaRetiro = campos.fechaRetiro.value;
    cotizacion.fechadevolucion = campos.fechadevolucion.value;
    cotizacion.nacionalidad = campos.nacionalidad.value;
    cotizacion.pais = campos.nacionalidad.selectedOptions[0].text;
    cotizacion.tipoVehiculo = campos.tipoVehiculo.selectedOptions[0].id;
    cotizacion.seguro = campos.seguro.selectedOptions[0].id;

    try {
        localStorage.setItem(clave, JSON.stringify(cotizacion));
        mensaje.textContent = "Cotización guardada.";
    } catch {
        mensaje.textContent = "No se pudo guardar la cotización.";
    }
}

// 5. Al abrir la página, parse convierte el texto guardado en un objeto.
async function iniciar() {
    let codigo = "CRI";
    let pais = "Costa Rica";
    try {
        cotizacion = JSON.parse(localStorage.getItem(clave));
        if (cotizacion) {
            codigo = cotizacion.nacionalidad;
            pais = cotizacion.pais;
            campos.fechaRetiro.value = cotizacion.fechaRetiro;
            campos.fechadevolucion.value = cotizacion.fechadevolucion;
            campos.tipoVehiculo.value = document.getElementById(cotizacion.tipoVehiculo).value;
            campos.seguro.value = document.getElementById(cotizacion.seguro).value;
            mostrarResultados();
        }
    } catch {
        limpiarResultados();
    }

    try {
        await cargarNacionalidades(codigo);
        if (campos.nacionalidad.value !== codigo) limpiarResultados();
        campos.btnCalcular.disabled = false;
        mensaje.textContent = "";
    } catch (error) {
        // Si falla la consulta, mostrar solo el país guardado o Costa Rica.
        campos.nacionalidad.innerHTML = "";
        campos.nacionalidad.add(new Option(pais, codigo));
        mensaje.textContent = error.message;
    }
}

// Estos eventos conectan los controles del HTML con las funciones.
formulario.addEventListener("submit", calcular);
formulario.addEventListener("input", limpiarResultados);
campos.btnGuardar.addEventListener("click", guardarCotizacion);
iniciar();
