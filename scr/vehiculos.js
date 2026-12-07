// Las claves corresponden a los id de las opciones de Tipo Vehículo.
const catalogo = {
    COM: [
        { imagen: "Compacto1.png", modelo: "KIA PICANTO", anio: 2016 },
        { imagen: "Compacto2.png", modelo: "FORD FIESTA ST", anio: 2015 },
        { imagen: "Compacto3.png", modelo: "PEUGEOT 308", anio: 2018 }
    ],
    MED: [
        { imagen: "Mediano1.png", modelo: "HONDA CITY CAR", anio: 2017 },
        { imagen: "Mediano2.png", modelo: "MERCEDES SLS", anio: 2015 },
        { imagen: "Mediano3.png", modelo: "FORD FIESTA ST", anio: 2016 }
    ],
    "4WD": [
        { imagen: "TodoTerreno1.png", modelo: "TOYOTA FJ CRUISER", anio: 2016 },
        { imagen: "TodoTerreno2.png", modelo: "TOYOTA Prado", anio: 2018 },
        { imagen: "TodoTerreno3.png", modelo: "NISSAN JUKE", anio: 2017 }
    ],
    FAM: [
        { imagen: "Familiar1.png", modelo: "TOYOTA SIENNA", anio: 2018 },
        { imagen: "Familiar2.png", modelo: "DODGE GRAND CARAVANE", anio: 2015 },
        { imagen: "Familiar3.png", modelo: "HYUNDAI ELANTRA", anio: 2016 }
    ]
};

const tipoVehiculo = document.getElementById("tipoVehiculo");
const miniaturas = document.querySelectorAll("#listaImge img");
const vista = document.getElementById("imgVista");

// Si falta una foto, el modelo sigue disponible en la galería.
function cargarFoto(imagen, vehiculo) {
    const texto = imagen.nextElementSibling;
    imagen.alt = vehiculo.modelo + ", año " + vehiculo.anio;
    imagen.hidden = false;
    texto.hidden = true;
    imagen.onerror = function () {
        imagen.hidden = true;
        texto.hidden = false;
        texto.textContent = imagen === vista ? "No se encontró images/" + vehiculo.imagen : imagen.alt;
    };
    imagen.src = "images/" + vehiculo.imagen;
}

function mostrarTodo() {
    const tipo = tipoVehiculo.selectedOptions[0].id;
    for (let i = 0; i < miniaturas.length; i++) {
        cargarFoto(miniaturas[i], catalogo[tipo][i]);
    }
    mostrarImagen(1);
}

function mostrarImagen(numero) {
    const tipo = tipoVehiculo.selectedOptions[0].id;
    const vehiculo = catalogo[tipo][numero - 1];
    cargarFoto(vista, vehiculo);
    document.getElementById("modelo").textContent = vehiculo.modelo;
    document.getElementById("anio").textContent = "Año " + vehiculo.anio;

    for (let i = 0; i < miniaturas.length; i++) {
        miniaturas[i].parentElement.setAttribute("aria-pressed", i === numero - 1);
    }
}

tipoVehiculo.selectedIndex = 0;
mostrarTodo();
