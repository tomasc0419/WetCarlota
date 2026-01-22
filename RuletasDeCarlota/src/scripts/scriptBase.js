

// ─── Alarma de “tiempo terminado” ───
const alarmAudio = document.getElementById("alarmAudio");

/* ── Desbloqueo móvil (silencioso) ───────────────────── */
let audioUnlocked = false;

function unlockAlarmAudio() {
  if (audioUnlocked || !alarmAudio) return;

  alarmAudio.muted  = true;   // lo silenciamos
  alarmAudio.volume = 0;      // doble seguridad

  alarmAudio.play().then(() => {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
    audioUnlocked = true;     // marcado como desbloqueado
  }).catch(() => {/* ignorar bloqueos */});
}

/* Se ejecuta una sola vez al primer tap/click */
["click", "touchstart"].forEach(ev =>
  document.addEventListener(ev, unlockAlarmAudio, { once: true, capture: true })
);
//----------color de fondo de pantalla según el tipo de jugador
function actualizarFondoPorSeccion(index) {
  const seccion = sections[index];

  if (seccion === "rankingResultsScreen") {
    // No tocar el fondo aquí — lo hace renderRanking
    return;
  }

  if (["InteractionScreen", "confirmationScreen"].includes(seccion)) {
    document.body.style.backgroundColor = getColorPorAccion(ultimaAccion, turnoActual);
  } else {
    document.body.style.backgroundColor = "";
  }
}

function t (key) {
  const lang = localStorage.getItem("lang") || "es";
  const traducciones = translations?.[lang] || {};
  return traducciones[key] ?? key;          // fallback = clave original
}
// -------------------------
// Flujo de navegación por pasos
// -------------------------
const sections = [
"menu", "jugarSelector", "turnSelector",
"playerConfig", "turnScreen", "wheelScreen", "ActionsScreen", "InteractionScreen", "confirmationScreen", "startTimer", "timerScreen","reviewScreen","calificacionScreen","resultsScreen", "rankingResultsScreen", "finalScreen"
];
const sectionsWithInfoBtn = [
  "turnSelector",
  "playerConfig",
  "wheelScreen",
  "ActionsScreen",
  "InteractionScreen",
  "confirmationScreen",
  "startTimer",
  "resultsScreen"
];
const tiempoClaves = ["22s", "69s", "10m", "4m"];
const distanciaClaves = ["pasos", "manos", "pestañas", "almohadas", "lenguas"];
const accionClaves = ["permitir", "tomar", "servir", "aceptar"];

let currentStep = 0;
showSectionByIndex(currentStep); // ← CORRECCIÓN: activa control de visibilidad del botón "Volver"


function ShowBackButton(index) {
const backBtn = document.getElementById("backBtn");
if (index === 0) {
backBtn.classList.add("hidden");
} else {
backBtn.classList.remove("hidden");
}
}
// -------------------------
// historial de jugadas 
//--------------------------

const historialCalificaciones = [];

// -------------------------
// Lógica del juego
// -------------------------
let jugadores = [];
let jugadoresDatosActuales = [];
let playerCount = 0;
let totalTurnsIniciales = 0;
let remainingTurns = 0;
let turnoActual = 0;
let historialNotas = [];

const listaDeIdeas = [
"Besar",
"Lamer",
"Morder",
"Chupar",
"Rozar",
"Acariciar",
"Soplar",
"Susurrar",
"Presionar",
"Resbalar",
"Rasguñar",
"Frotar",
"Deslizar",
"Pellizcar",
"Masajear",
"Excitar",
"Provocar",
"Atar",
"Desatar",
"Explorar",
"Observar",
"Apretar",
"Sujetar",
"Lamer lentamente",
"Lamer bruscamente",
"Mordisquear",
"Excitar sin tocar",
"Jugar",
"Simular",
"Hacer cosquillas",
"Invadir",
"Recorrer",
"Presionar muy suave",
"Presionar muy fuerte",
"Aumentar la tensión",
"Prolongar",
"Exigir",
"Ceder",
"Provocar suspiros",
"Controlar",
"Guiar",
"Reprimir",
"Liberar",
"Cuello",
"Orejas",
"Labios",
"Pecho",
"Pezones",
"Espalda",
"Cintura",
"Cadera",
"Vientre",
"Nalgas",
"Interior de los muslos",
"Rodillas",
"Tobillos",
"Pies",
"Dedos de las manos",
"Dedos de los pies",
"Pantorrillas",
"Gemelos",
"Ombligo",
"Hombros",
"Clavícula",
"Mandíbula",
"Mejillas",
"Cuero cabelludo",
"Palmas",
"Muñecas",
"Parte baja de la espalda",
"Espalda alta",
"Lado interno de los brazos",
"Línea de la columna",
"Parte interna de las muñecas",
"Zona lumbar",
"Parte interna de las rodillas",
"Zona detrás de las orejas",
"Parte baja del abdomen",
"Seda",
"Cuerda",
"Aceite",
"Pluma",
"Látigo",
"Esposas",
"Venda para ojos",
"Hielo",
"Cera tibia",
"Masajeador",
"Crema comestible",
"Chocolate líquido",
"Juguete vibrador",
"Joya para el cuerpo",
"Succión suave",
"Collar",
"Anillo vibrador",
"Cinta adhesiva sensual",
"Lubricante cálido",
"Pluma de marabú",
"Corbata",
"Guantes de encaje",
"Paleta de golosina",
"Botella de vino",
"Espejo"
];

const playersContainer = document.getElementById("playersContainer");
const addPlayerBtn = document.getElementById("addPlayerBtn");
const removePlayerBtn = document.getElementById("removePlayerBtn");
const startGameBtn = document.getElementById("startGameBtn");

document.getElementById("startBtn").addEventListener("click", () => {
showSectionByIndex(1);
});

const jugarBtn = document.getElementById("jugadaAsistidaBtn");

jugarBtn.addEventListener("click", () => {
showSectionByIndex(2);
});


document.querySelectorAll(".turn-btn").forEach(button => {
button.addEventListener("click", () => {
totalTurnsIniciales = parseInt(button.dataset.turns);
remainingTurns = totalTurnsIniciales;
showSectionByIndex(3);
playersContainer.innerHTML = "";
jugadores = [];
playerCount = 0;
addPlayer();
addPlayer();
});
});

function addPlayer() {
const div = document.createElement("div");
div.className = "player-entry";

const nameInput = document.createElement("input");
nameInput.type = "text";
const currentLang = localStorage.getItem("lang") || "es";
const letter = String.fromCharCode(65 + playerCount).toLowerCase();
nameInput.placeholder = `${translations[currentLang].playerPrefix} ${letter}`;

nameInput.className = "player-name-input";

const colores = ["#FFC547", "#E000B4", "#5B0049"];
let randomColor = colores[Math.floor(Math.random() * colores.length)];
const colorInput = document.createElement("input");
colorInput.type = "color";
const colorCircle = document.createElement("div");
colorCircle.className = "color-circle";
colorInput.value =  randomColor;
colorCircle.style.backgroundColor = colorInput.value;
colorCircle.appendChild(colorInput);

colorInput.addEventListener("input", () => {
colorCircle.style.backgroundColor = colorInput.value;
});

div.appendChild(nameInput);
div.appendChild(colorCircle);
playersContainer.appendChild(div);

jugadores.push({ input: nameInput, colorInput });
playerCount++;
}

//addPlayerBtn.addEventListener("click", addPlayer);
//removePlayerBtn.addEventListener("click", () => {
//if (jugadores.length > 2) {
//playersContainer.removeChild(playersContainer.lastElementChild);
//jugadores.pop();
//playerCount--;
//} else {
//alert("Debe haber al menos 2 jugadores.");
//}
//});

startGameBtn.addEventListener("click", () => {

historialCalificaciones.length = 0;

const nuevosDatos = jugadores.map(p => ({
nombre: p.input.value.trim(),
color: p.colorInput.value

}));

const nombresInvalidos = nuevosDatos.some(p => p.nombre === "");

if (nombresInvalidos) {
mostrarAlertaPersonalizada("enterAllNames");
return;
}


jugadoresDatosActuales = nuevosDatos;
turnoActual = 0;
remainingTurns = totalTurnsIniciales;
updateTurnsText();
document.getElementById("currentPlayerName").textContent = jugadoresDatosActuales[turnoActual].nombre;

showSectionByIndex(4);
});

function updateTurnsText() {
  const lang = localStorage.getItem("lang") || "es";
  const prefix = translations[lang]?.turnsLeftPrefix || "Turnos restantes";
  document.getElementById("turnsLeft").textContent = `${prefix}: ${remainingTurns}`;
}


// -------------------------
// Mecánica de turnos y ruleta
// -------------------------
let ruletaGirada = false;
let ultimoTiempo = "";
let ultimaDistancia = "";
let ultimaAccion = "";
let historialTiros = [];

document.getElementById("continueBtn").addEventListener("click", () => {
ruletaGirada = false;
document.getElementById("rollBtn").classList.remove("disabled");

// Reiniciar los textos de los botones de ruleta
setWheelButtonLabels();

// Ocultar el botón de continuar (por si se reutiliza entre turnos)
showActionsBtn.classList.add("hidden");

showSectionByIndex(5);
});

const rollBtn = document.getElementById("rollBtn");
const showActionsBtn = document.getElementById("showActions");

document.getElementById("ideas").addEventListener("click", () => {
const lang = localStorage.getItem("lang") || "es";
const ideas = translations[lang]?.ideas || translations["es"].ideas;
const idea = ideas[Math.floor(Math.random() * ideas.length)];
document.getElementById("ideas").textContent = idea;
});

function resetIdeasButton() {
  const lang = localStorage.getItem("lang") || "es";
  const t = translations[lang];
  const ideaBtn = document.getElementById("ideas");
  if (ideaBtn && t.boxIdeas) {
    ideaBtn.textContent = t.boxIdeas;
  }
}

// Asegúrate de que esta línea esté en el scope superior de tu archivo:


// BOTÓN PARA GIRAR RULETA
rollBtn.addEventListener("click", () => {
if (ruletaGirada) return;

const lang = localStorage.getItem("lang") || "es";
const t = translations[lang];

const timeBtn = document.getElementById("timeBtn");
const distanceBtn = document.getElementById("distanceBtn");
const roleBtn = document.getElementById("roleBtn");

timeBtn.classList.add("spinning");
distanceBtn.classList.add("spinning");
roleBtn.classList.add("spinning");

const spinDuration = 1500;
const start = Date.now();

const interval = setInterval(() => {
const elapsed = Date.now() - start;

timeBtn.textContent = t.tiempos[tiempoClaves[Math.floor(Math.random() * tiempoClaves.length)]];
distanceBtn.textContent = t.distancias[distanciaClaves[Math.floor(Math.random() * distanciaClaves.length)]];
roleBtn.textContent = t.roles[accionClaves[Math.floor(Math.random() * accionClaves.length)]];

if (elapsed >= spinDuration) {
  clearInterval(interval);

  // Asignar claves internas (sin const)
  ultimoTiempo = tiempoClaves[Math.floor(Math.random() * tiempoClaves.length)];
  ultimaDistancia = distanciaClaves[Math.floor(Math.random() * distanciaClaves.length)];
  ultimaAccion = accionClaves[Math.floor(Math.random() * accionClaves.length)];

  setTimeout(() => {
    timeBtn.classList.remove("spinning");
    distanceBtn.classList.remove("spinning");
    roleBtn.classList.remove("spinning");

    timeBtn.textContent = t.tiempos[ultimoTiempo];
    distanceBtn.textContent = t.distancias[ultimaDistancia];
    roleBtn.textContent = t.roles[ultimaAccion];

    // Calcular tiempo en segundos
    let tiempoEnSegundos = 60;
    const match = ultimoTiempo.match(/(\d+)/);
    if (match) {
      const cantidad = parseInt(match[1], 10);
      tiempoEnSegundos = ultimoTiempo.includes("m") ? cantidad * 60 : cantidad;
    }

    totalTime = tiempoEnSegundos;
    timeRemaining = tiempoEnSegundos;
    updateTimerDisplay(timeRemaining);

    historialTiros.push({
      jugador: jugadoresDatosActuales[turnoActual].nombre,
      color: jugadoresDatosActuales[turnoActual].color,
      tiempo: ultimoTiempo,
      distancia: ultimaDistancia,
      accion: ultimaAccion,
      turno: totalTurnsIniciales - remainingTurns + 1
    });

    ruletaGirada = true;
    rollBtn.classList.add("disabled");
    showActionsBtn.classList.remove("hidden");
  }, 300);
}
  }, 50); // intervalo fijo confiable
});



showActionsBtn.addEventListener("click", () => {
const lang = localStorage.getItem("lang") || "es";
const t = translations[lang];

document.getElementById("time").textContent = t.tiempos[ultimoTiempo] || ultimoTiempo;
document.getElementById("distance").textContent = (t.distancias[ultimaDistancia] || ultimaDistancia);
document.getElementById("action").textContent = t.roles[ultimaAccion] || ultimaAccion;
document.getElementById("currentPlayerName").textContent = jugadoresDatosActuales[turnoActual].nombre;

showSectionByIndex(sections.indexOf("ActionsScreen"));
});


document.getElementById("interactionBtn").addEventListener("click", () => {
const lang = localStorage.getItem("lang") || "es";
const t = translations[lang];

const tiempo1 = document.getElementById("time").textContent;
const distancia1 = document.getElementById("distance").textContent;
const accion1 = document.getElementById("action").textContent;

document.getElementById("time2").textContent = tiempo1;
document.getElementById("distance2").textContent = distancia1;
document.getElementById("action2").textContent = accion1;

const resumen = t.interactionResumen
.replace("{tiempo}", tiempo1)
.replace("{distancia}", distancia1.toLowerCase())
.replace("{accion}", accion1.toLowerCase());

document.getElementById("textoResumen1").textContent = resumen;

document.getElementById("playerNote").value = "";
actualizarPlaceholder();
// Resetea el botón de ideas aquí:
resetIdeasButton();
showSectionByIndex(sections.indexOf("InteractionScreen"));
});

document.getElementById("saveNoteBtn").addEventListener("click", () => {
  const lang = localStorage.getItem("lang") || "es";
  const t = translations[lang];
  // Copiar valores visibles
  const tiempo = document.getElementById("time").textContent;
  const distancia = document.getElementById("distance").textContent;
  const accion = document.getElementById("action").textContent;
  const nota = document.getElementById("playerNote").value.trim(); 
  const jugadorActual = jugadoresDatosActuales[turnoActual].nombre;
  const otroJugador = jugadoresDatosActuales[(turnoActual + 1) % jugadoresDatosActuales.length].nombre;
  let jugadorInicio= "";
  let jugadorFinal ="";
  let textoResumen ="";
  document.getElementById("time3").textContent = tiempo;
  document.getElementById("distance3").textContent = distancia;
  document.getElementById("action3").textContent = accion;
  document.getElementById("notaGuardada").textContent = nota || t.sinNota;
  let GuiaConfirmacion = document.getElementById("confirmationLabel");
  // Guardar en historial de notas
  historialNotas.push({
  jugador: jugadoresDatosActuales[turnoActual].nombre,
  turno: totalTurnsIniciales - remainingTurns + 1,
  tiempo,
  distancia,
  accion,
  nota
  });
  
  const claveAccion = obtenerClaveDeTraduccion(t.roles, accion);  // ← usamos clave, no texto traducido

if (claveAccion === "tomar") {
  jugadorInicio = jugadorActual;
  jugadorFinal = otroJugador;
  GuiaConfirmacion.textContent = `${jugadorFinal}, ${lang === "es" ? "¿Puedes permitirlo?" : "Can you allow it?"}`;
  textoResumen = t.resumenTemplates[claveAccion]
.replace("{jugador}", jugadorInicio)
.replace("{otro}", jugadorFinal)
.replace("{tiempo}", tiempo)
.replace("{distancia}", distancia.toLowerCase());
} else if (claveAccion === "aceptar") {
  jugadorInicio = jugadorActual;
  jugadorFinal = otroJugador;
  GuiaConfirmacion.textContent = `${jugadorFinal}, ${lang === "es" ? "¿Puedes hacerlo?" : "Can you do it?"}`;
  textoResumen = `${jugadorInicio}: ${t.interactionResumen.replace("{tiempo}", tiempo).replace("{distancia}", distancia.toLowerCase()).replace("{accion}", accion.toLowerCase())}`;
  textoResumen = t.resumenTemplates[claveAccion]
.replace("{jugador}", jugadorInicio)
.replace("{otro}", jugadorFinal)
.replace("{tiempo}", tiempo)
.replace("{distancia}", distancia.toLowerCase());
} else if (claveAccion === "permitir") {
  jugadorFinal = otroJugador;
  jugadorInicio = jugadorActual;
  GuiaConfirmacion.textContent = `${jugadorInicio}, ${lang === "es" ? "¿Puedes permitirlo?" : "Can you allow it?"}`;
  textoResumen = t.resumenTemplates[claveAccion]
.replace("{jugador}", jugadorInicio)
.replace("{otro}", jugadorFinal)
.replace("{tiempo}", tiempo)
.replace("{distancia}", distancia.toLowerCase());
 
} else if (claveAccion === "servir") {
  jugadorFinal = otroJugador;
  jugadorInicio = jugadorActual;
  GuiaConfirmacion.textContent = `${jugadorInicio}, ${lang === "es" ? "¿Puedes hacerlo?" : "Can you do it?"}`;
  textoResumen = t.resumenTemplates[claveAccion]
.replace("{jugador}", jugadorInicio)
.replace("{otro}", jugadorFinal)
.replace("{tiempo}", tiempo)
.replace("{distancia}", distancia.toLowerCase());
}
 

  document.getElementById("textoResumen").textContent = textoResumen;
  

  // Mostrar pantalla
  showSectionByIndex(sections.indexOf("confirmationScreen"));
});
function obtenerClaveDeTraduccion(objetoTraducciones, valorTraducido) {
  return Object.keys(objetoTraducciones).find(clave => objetoTraducciones[clave] === valorTraducido);
}
//----------------------------------------------------------------------------

// Show section by index
function showSectionByIndex(index) {
  const prevStep = currentStep; // ← DECLARAR prevStep ANTES DE USARLO
  sections.forEach((id, i) => {
    const section = document.getElementById(id);
    if (section) {
      section.classList.toggle("hidden", i !== index);
    }
  });

  currentStep = index;
  ShowBackButton(index);

  // Si salimos de la pantalla de temporizador, detener el conteo
  if (sections[prevStep] === "timerScreen" && sections[index] !== "timerScreen") {
    clearInterval(timerInterval);
    timerInterval = null;
    isRunning = false;
    updateButtons();
  }

  // Ocultar o mostrar botón de información
  const infoBtn = document.getElementById("infoBtn");
  if (infoBtn) {
    if (sectionsWithInfoBtn.includes(sections[index])) {
      infoBtn.classList.remove("hidden");
    } else {
      infoBtn.classList.add("hidden");
    }
  }



actualizarFondoPorSeccion(index);



  // Reiniciar si volvemos a configuración
  if (sections[index] === "playerConfig" && jugadoresDatosActuales.length > 0) {
    remainingTurns = totalTurnsIniciales;
    turnoActual = 0;
    updateTurnsText();
    document.getElementById("currentPlayerName").textContent = jugadoresDatosActuales[turnoActual].nombre;
  }
}


// -------------------------
const finalBtn = document.getElementById("newGameBtn");
finalBtn.addEventListener("click", () => { 
    jugadoresDatosActuales = [];
    playerCount = 0;  
    totalTurnsIniciales = 0;
    remainingTurns = 0;
    turnoActual = 0;
    historialNotas = [];
    historialCalificaciones.length = 0;  

    
    showSectionByIndex(2); // 
 }); 
 //Volver al menú principal
const nextTurnBtn = document.getElementById("nextTurnBtn");

nextTurnBtn.addEventListener("click", () => {
// -------------------
// GUARDAR CALIFICACIÓN
// -------------------
const slider = document.getElementById("calificacionSlider");
const puntaje = parseInt(slider.value, 10);


const jugadorActual = jugadoresDatosActuales[turnoActual];
const otroJugador = jugadoresDatosActuales[(turnoActual + 1) % jugadoresDatosActuales.length];

const accion  = (ultimaAccion || "").toLowerCase();
const esPlacer = accion === "tomar" || accion === "aceptar";

const tipo    = esPlacer ? "placer" : "comodidad";
/*  Nombre correcto según la lógica de la pantalla  */
const jugador = jugadorActual.nombre;


/*  Color del dueño del turno (el que recibe)        */
const color   = jugadorActual.color;
const nota = document.getElementById("playerNote").value.trim(); 

historialCalificaciones.push({
jugador,
tipo,
accion,
puntaje,
turno: totalTurnsIniciales - remainingTurns + 1,
color, 
nota
});

// -------------------
// AVANZAR TURNO
// -------------------
if (remainingTurns <= 1) {
mostrarAlertaPersonalizada("noMoreTurns");
showSectionByIndex(sections.indexOf("resultsScreen"));
return;
}

remainingTurns--;
turnoActual = (turnoActual + 1) % jugadoresDatosActuales.length;

updateTurnsText();
document.getElementById("currentPlayerName").textContent = jugadoresDatosActuales[turnoActual].nombre;

ruletaGirada = false;
rollBtn.classList.remove("disabled");
showActionsBtn.classList.add("hidden");

showSectionByIndex(sections.indexOf("turnScreen"));
});
document.getElementById("playerNote").value = "";
// -------------------------
//updateReviewScreen
//--------------------------
function updateReviewScreen() {
  const playerOwner = document.getElementById("playerOwner");
  const actionOwner = document.getElementById("actionOwner");

  const lang = localStorage.getItem("lang") || "es";
  const t = translations[lang];

  /* ───── Jugador ───── */
  if (jugadoresDatosActuales[turnoActual]) {
    playerOwner.textContent = jugadoresDatosActuales[turnoActual].nombre;
  } else {
    playerOwner.textContent = t.unknownPlayer;          // ← traducción
  }

  /* ───── Acción / Rol ───── */
  if (ultimaAccion) {
    // `ultimaAccion` es la clave interna ("permitir", "tomar", …)
    // La mostramos traducida y, si faltara la clave, dejamos el original
    actionOwner.textContent = t.roles[ultimaAccion] ?? ultimaAccion;
  } else {
    actionOwner.textContent = t.unknownAction;          // ← traducción
  }
}

const reviewBtn = document.getElementById("reviewBtn");
reviewBtn.addEventListener("click", () => {
updateReviewScreen(); // primero actualizas el contenido
showSectionByIndex(sections.indexOf("reviewScreen")); // luego cambias de sección
});

const notaInput = document.getElementById("playerNote");
const botonesNota = document.getElementById("botonesNota");
const clearNoteBtn = document.getElementById("cancelNoteBtn");

const continueDescriptionBtn = document.getElementById("continueDescriptionBtn");
continueDescriptionBtn.addEventListener("click", () => {
updateCalificacionScreen();
showSectionByIndex(sections.indexOf("calificacionScreen"));
});
//--------------------------
//calificacionScreen 
//--------------------------
function updateCalificacionScreen () {
  const lang  = localStorage.getItem("lang") || "es";
  const t     = translations[lang];

  const jugadorActual = jugadoresDatosActuales[turnoActual];                       // dueño del turno
  
  const accion        = ultimaAccion?.toLowerCase();

  // --- Nombre a mostrar en pantalla ---
  const esPlacer      = accion === "tomar" || accion === "aceptar";
  const nombreJugador = jugadorActual.nombre;

  // --- Actualiza nombre ---
  document.getElementById("jugadorRol").textContent = nombreJugador;

  // --- Pregunta + texto explicativo, dependientes de la acción e idioma ---
  const pregunta     = esPlacer ? t.questionPlacer     : t.questionComodo;
  const complemento  = esPlacer ? t.complementPlacer  : t.complementComodo;

  const preguntaEl   = document.getElementById("texto-pregunta");
  const complemEl    = document.getElementById("textoComplemento");

  preguntaEl.innerHTML   = pregunta;
  complemEl.classList.add("explicacion-texto");
  complemEl.innerHTML    = complemento;

  // --- Color del *thumb* SIEMPRE es el color del dueño del turno ---
  const slider = document.getElementById("calificacionSlider");
  if (slider) slider.style.setProperty("--thumb-color", jugadorActual.color);
}



function actualizarVisibilidadBotones() {
    if (notaInput.value.trim() !== "") {
        botonesNota.classList.remove("hidden");
    } else {
        botonesNota.classList.add("hidden");
    }
}
clearNoteBtn.addEventListener("click", () => {
  notaInput.value = ""; // limpia el input
  botonesNota.classList.add("hidden"); // oculta botones si están visibles
});

notaInput.addEventListener("input", actualizarVisibilidadBotones);
actualizarVisibilidadBotones(); // Verifica al cargar

document.getElementById("noAceptoNoteBtn").addEventListener("click", () => {
showSectionByIndex(sections.indexOf("InteractionScreen"));
});

document.getElementById("AceptoNoteBtn").addEventListener("click", () => {
showSectionByIndex(sections.indexOf("startTimer"));
});


document.getElementById("startTimerBtn").addEventListener("click", () => {
  showSectionByIndex(sections.indexOf("timerScreen"));
});
document.getElementById("startTimerBtn2").addEventListener("click", () => {
  showSectionByIndex(sections.indexOf("timerScreen"));
});
// -------------------------
// Lógica del temporizador
// -------------------------
let timerInterval = null;
let isRunning = false;
let totalTime = 60;
let timeRemaining = 60;

const timerDisplay = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startTimerBtn2');
const pauseBtn = document.getElementById('pauseTimerBtn');
const resumeBtn = document.getElementById('resumeTimerBtn');
const initTimerBtn = document.getElementById('startTimerBtn');

function updateTimerDisplay(seconds) {
const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
const secs = String(seconds % 60).padStart(2, '0');
timerDisplay.textContent = `${mins}:${secs}`;
}

function updateButtons() {
const haTerminado = timeRemaining <= 0;

// Mostrar el botón de reiniciar si no está corriendo o si ha terminado
startBtn.classList.toggle('hidden', isRunning);

// Mostrar el botón de pausa solo si está corriendo y no ha terminado
pauseBtn.classList.toggle('hidden', !isRunning || haTerminado);

// Mostrar el botón de reanudar solo si está pausado y no ha terminado
resumeBtn.classList.toggle('hidden', isRunning || haTerminado || timeRemaining === totalTime);
}

function startCountdown() {
clearInterval(timerInterval);
isRunning = true;
updateButtons();
updateTimerDisplay(timeRemaining); // Mostrar antes del primer tick

timerInterval = setInterval(() => {
if (!isRunning || sections[currentStep] !== "timerScreen") {
clearInterval(timerInterval);
timerInterval = null;
return;
}

timeRemaining--;

if (timeRemaining <= 0) {
  clearInterval(timerInterval);
  timerInterval = null;
  isRunning = false;
  timeRemaining = 0;
  updateTimerDisplay(0);
  updateButtons();

  if (sections[currentStep] === "timerScreen") {
    mostrarAlertaPersonalizada("timeUp");
  }

  return;
}

updateTimerDisplay(timeRemaining);


}, 1000);
}

function pauseCountdown() {
if (!isRunning) return;
clearInterval(timerInterval);
timerInterval = null;
isRunning = false;
updateButtons(); // Asegura visibilidad de botones
}

function resumeCountdown() {
if (!isRunning && timeRemaining > 0) {
startCountdown();
}
}

startBtn.addEventListener('click', () => {
timeRemaining = totalTime;
updateTimerDisplay(timeRemaining); // ← Mostrar tiempo reiniciado correctamente
startCountdown();
});

pauseBtn.addEventListener('click', pauseCountdown);
resumeBtn.addEventListener('click', resumeCountdown);

initTimerBtn.addEventListener('click', () => {
clearInterval(timerInterval);
isRunning = false;
timeRemaining = totalTime;
updateTimerDisplay(timeRemaining);
updateButtons();
actualizarColorJugador?.();
showSectionByIndex(sections.indexOf("timerScreen"));
startCountdown();
});

// Eventos de botones de control del cronómetro
startBtn.addEventListener('click', () => {
clearInterval(timerInterval);
isRunning = false;
timeRemaining = totalTime;
updateTimerDisplay(timeRemaining);
startCountdown();
});

pauseBtn.addEventListener('click', pauseCountdown);
resumeBtn.addEventListener('click', resumeCountdown);
  
//---------------------------------
// Información por sección sin paginación
//---------------------------------

const infoBtn = document.getElementById('infoBtn');
const infoOverlay = document.getElementById('infoOverlay');
const infoText = document.getElementById('infoText');
const closeBtn = document.getElementById('closeInfo');

// Al hacer clic en el botón "?"
infoBtn.addEventListener('click', () => {
  const lang = localStorage.getItem("lang") || "es";
  const sectionKey = sections[currentStep] || "menu";
  const contenido = translations[lang].info?.[sectionKey];

  // Si es un array, lo unimos con <hr> para visualización continua
  if (Array.isArray(contenido)) {
    infoText.innerHTML = contenido.join("<hr>");
  } else {
    infoText.innerHTML = contenido || "Información no disponible.";
  }

  infoOverlay.classList.remove("hidden");
  infoOverlay.classList.add("fade-in");
  infoOverlay.classList.remove("fade-out");
});

// Botón cerrar
closeBtn.addEventListener('click', () => {
  infoOverlay.classList.remove("fade-in");
  infoOverlay.classList.add("fade-out");
  setTimeout(() => {
    infoOverlay.classList.add("hidden");
  }, 300);
});


//-------------------------
// Placeholder
//--------------------------
function actualizarPlaceholder() {
const lang = localStorage.getItem("lang") || "es";
const t = translations[lang];
const jugador = jugadoresDatosActuales[turnoActual]?.nombre || "Jugador A";
const otro = jugadoresDatosActuales[(turnoActual + 1) % jugadoresDatosActuales.length]?.nombre || "Jugador B";
const accion = ultimaAccion?.toLowerCase?.() || "permitir";

const plantilla = t.notePlaceholders?.[accion];
if (!plantilla) return;

const texto = plantilla
.replace("{jugador}", jugador)
.replace("{otro}", otro);

document.getElementById("playerNote").placeholder = texto;
}


// -------------------------
// Color del fondo de pantalla y
//--------------------------

function getColorPorAccion(ultimaAccion, turnoActual) {
const totalJugadores = jugadoresDatosActuales.length;
const jugadorActual = jugadoresDatosActuales[turnoActual];
const otroJugador = jugadoresDatosActuales[(turnoActual + 1) % totalJugadores];

const accion = ultimaAccion?.toLowerCase(); // asegura minúsculas

if (accion === "tomar" || accion === "aceptar") {
return jugadorActual?.color || "";
} else if (accion === "permitir" || accion === "servir") {
return otroJugador?.color || "";
}

return "";
}
// Color del jugador actual
function actualizarColorJugador() {
const circle = document.getElementById("playerColorCircle");
if (circle && jugadores[turnoActual]) {
circle.style.backgroundColor = getColorPorAccion(ultimaAccion, turnoActual);
}
}

function mostrarAlertaPersonalizada (key) {
  const alertBox   = document.getElementById("customAlert");
  const messageBox = document.getElementById("customAlertMessage");
  const closeBtn   = document.getElementById("customAlertCloseBtn");

  messageBox.textContent = t(key);      // Traducción
  closeBtn.textContent   = t("close");

  // ─── Reproducción de alarma en bucle ───
if (key === "timeUp") {
  alarmAudio.muted = false;          
  alarmAudio.volume = 1;
  alarmAudio.currentTime = 0;
  alarmAudio.play().catch(() => {});
}

  alertBox.classList.remove("hidden");
  requestAnimationFrame(() => alertBox.classList.add("visible"));

  closeBtn.onclick = () => {
    alertBox.classList.remove("visible");
    setTimeout(() => alertBox.classList.add("hidden"), 400);

    // Detiene y reinicia la alarma
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
  };
}



// -------------------------
// Botón "resultados"
// -------------------------
document.getElementById("resultados").addEventListener("click", () => {
  buildRankings();                    // genera la cola
  rankingIndex = 0;
  renderRanking();                    // renderiza el primer bloque
  showSectionByIndex(sections.indexOf("rankingResultsScreen"));  // redirige a la nueva
});

document.getElementById("nextRankingBtn").addEventListener("click", () => {
  if (rankingIndex < rankingsSeq.length - 1) {
    rankingIndex++;
    renderRanking();
  } else {
    showSectionByIndex(sections.indexOf("finalScreen"));
  }
});
/* ╔═══════════════════════════════════════════════════════╗
   ║  Construye la cola rankingsSeq SIN depender de 'tipo' ║
   ╚═══════════════════════════════════════════════════════╝ */
function buildRankings () {
  rankingsSeq = [];

const jugadoresUnicos = [...new Set(historialCalificaciones.map(h => h.jugador))];

jugadoresUnicos.forEach(nombre => {
  const datosJugador = historialCalificaciones.filter(h => h.jugador === nombre);

const jugadorObj = jugadoresDatosActuales.find(j => j.nombre.trim().toLowerCase() === nombre.trim().toLowerCase());
const colorJugador = jugadorObj?.color || "#FFFFFF";


  const placer = datosJugador.filter(h => h.tipo === "placer").sort((a,b) => b.puntaje - a.puntaje);
  if (placer.length) {
    rankingsSeq.push({
      jugador: nombre,
      tipo: "placer",
      color: colorJugador,
      items: placer
    });
  }

  const incomodo = datosJugador.filter(h => h.tipo === "comodidad").sort((a,b) => b.puntaje - a.puntaje);
  if (incomodo.length) {
    rankingsSeq.push({
      jugador: nombre,
      tipo: "comodidad",
      color: colorJugador,
      items: incomodo
    });
  }
});
};





function renderRanking () {
  const lang    = localStorage.getItem("lang") || "es";
  const t       = translations[lang];
  const box     = document.getElementById("rankingContainer");
  const nextBtn = document.getElementById("nextRankingBtn");
  const finBtn  = document.getElementById("finishRankingBtn");
  const screen  = document.getElementById("rankingResultsScreen");

  const data = rankingsSeq[rankingIndex];
  if (!box || !nextBtn || !finBtn) {
    console.warn("Ranking: elementos no disponibles");
    return;
  }

  if (!data) {
    box.innerHTML = `<p style="text-align:center">Sin datos para mostrar</p>`;
    nextBtn.classList.add("hidden");
    finBtn.classList.remove("hidden");
    return;
  }

  // Cambiar fondo de pantalla según el color del jugador
const colorFondo = data.tipo === "placer" ? data.color : "#FFFBFF";
document.body.style.setProperty("background-color", colorFondo, "important");



  const esPlacer = data.tipo === "placer";
const titulo = `
  <span class="ranking-label">${esPlacer ? t.rankingPlacer : t.rankingIncomodo}</span><br>
  <span class="ranking-player">${data.jugador}</span>
`;

const topItems = data.items.slice(0, 3); // ← solo las 3 mejores

const lista = data.items
  .slice(0, 3)  // ← SOLO LAS 3 MEJORES
  .map((item, i) => `
    <li class="ranking-item">
      <div class="ranking-score">${item.puntaje}/5</div>
      <div class="ranking-text">${item.nota || t.sinNota}</div>
    </li>
  `).join("");


  // ✅ Esto renderiza correctamente el bloque en pantalla
box.innerHTML = `
  <div class="ranking-card">
    <h2 class="ranking-title">${titulo}</h2>
    <ul class="ranking-list">${lista}</ul>
  </div>
`;


  const esUltimo = rankingIndex >= rankingsSeq.length - 1;
  nextBtn.classList.toggle("hidden", esUltimo);
  finBtn.classList.toggle("hidden", !esUltimo);

  window._rankingData = data; // <- ahora puedes acceder desde consola
console.log(`→ Mostrando ranking #${rankingIndex} | jugador: ${data.jugador} | tipo: ${data.tipo} | color: ${data.color}`)  
}





document.getElementById("finishRankingBtn").addEventListener("click", () => {
  // Lleva a la pantalla final
  showSectionByIndex(sections.indexOf("finalScreen"));
});

// -------------------------
// Botón "Volver"
// -------------------------
document.getElementById("backBtn").addEventListener("click", () => {
  rankingIndex = 0;

  if (sections[currentStep] === "finalScreen") {
    // Si estás en la pantalla final, vuelve a resultados
    showSectionByIndex(sections.indexOf("resultsScreen"));
  } else if (currentStep > 0) {
    showSectionByIndex(currentStep - 1);
  }
});

// -------------------------
// traductor de botones tiempo, distancia y rol
// -------------------------
function setWheelButtonLabels() {
const lang = localStorage.getItem("lang") || "es";
document.getElementById("timeBtn").textContent = translations[lang].labelTiempo;
document.getElementById("distanceBtn").textContent = translations[lang].labelDistancia;
document.getElementById("roleBtn").textContent = translations[lang].labelRol;
}


