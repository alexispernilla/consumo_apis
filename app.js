const OPENWEATHER_API_KEY = "9b58ea1b94cd8477b5b197ebf896bd6d".replace(/\s/g, "");

console.log("APP.JS CARGADO - KEY LEN:", OPENWEATHER_API_KEY.length, "KEY START:", OPENWEATHER_API_KEY.slice(0, 6));

const btnCargarFotos = document.getElementById("btnCargarFotos");
const gallery = document.getElementById("gallery");
const estadoFotos = document.getElementById("estadoFotos");

btnCargarFotos.addEventListener("click", cargarFotos);

function placeholderDataUri(texto) {
  const safe = String(texto || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400">
      <rect width="100%" height="100%" fill="#e5e7eb"/>
      <text x="50%" y="50%" font-size="28" text-anchor="middle" dominant-baseline="middle" fill="#111827" font-family="Arial">
        ${safe}
      </text>
    </svg>
  `.trim();
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

async function cargarFotos() {
  gallery.innerHTML = "";
  estadoFotos.textContent = "Cargando...";

  try {
    const resp = await fetch("https://picsum.photos/v2/list?page=1&limit=10");
    const fotos = await resp.json();

    fotos.forEach(foto => {
      const div = document.createElement("div");
      div.className = "photo";

      const src = `https://picsum.photos/id/${foto.id}/300/200`;
      const fallback = placeholderDataUri("Foto " + foto.id);

      div.innerHTML = `
        <img src="${src}" alt="Imagen">
        <div class="info">
          <h4>Autor: ${foto.author}</h4>
          <p>ID: ${foto.id}</p>
        </div>
      `;

      const img = div.querySelector("img");
      img.onerror = function() {
        this.onerror = null;
        this.src = fallback;
      };

      gallery.appendChild(div);
    });

    estadoFotos.textContent = "Fotos cargadas";
  } catch (error) {
    estadoFotos.textContent = "Error al cargar";
  }
}

const ciudadInput = document.getElementById("ciudadInput");
const btnBuscarClima = document.getElementById("btnBuscarClima");
const climaResultado = document.getElementById("climaResultado");

btnBuscarClima.addEventListener("click", buscarClima);

function normalizarCiudad(valor) {
  const v = (valor || "").trim();
  if (!v) return "";
  if (v.includes(",")) return v;
  return v + ",CO";
}

async function buscarClima() {
  const ciudad = normalizarCiudad(ciudadInput.value);

  if (!ciudad) {
    climaResultado.innerHTML = "<p>Escribe una ciudad</p>";
    return;
  }

  if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY.length < 20) {
    climaResultado.innerHTML = "<p>Agrega tu API key</p>";
    return;
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(ciudad)}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=es`;
    const resp = await fetch(url);
    const data = await resp.json();
    const cod = String(data.cod);

    console.log("CLIMA RESP:", cod, data.message || "ok");

    if (cod !== "200") {
      const msg = data.message ? `${data.message} (cod ${cod})` : `Error (cod ${cod})`;
      climaResultado.innerHTML = `<p>${msg}</p>`;
      return;
    }

    climaResultado.innerHTML = `
      <h3>${data.name}</h3>
      <p>Temperatura: ${data.main.temp} °C</p>
      <p>Clima: ${data.weather[0].description}</p>
    `;
  } catch (error) {
    climaResultado.innerHTML = "<p>Error en la consulta</p>";
  }
}

ciudadInput.addEventListener("keydown", function(e) {
  if (e.key === "Enter") buscarClima();
});

const pokemonInput = document.getElementById("pokemonInput");
const btnBuscarPokemon = document.getElementById("btnBuscarPokemon");
const pokemonResultado = document.getElementById("pokemonResultado");

btnBuscarPokemon.addEventListener("click", buscarPokemon);

async function buscarPokemon() {
  const nombre = pokemonInput.value.trim().toLowerCase();

  if (!nombre) {
    pokemonResultado.innerHTML = "<p>Escribe un Pokémon</p>";
    return;
  }

  try {
    const resp = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(nombre)}`);

    if (!resp.ok) {
      pokemonResultado.innerHTML = "<p>No encontrado</p>";
      return;
    }

    const data = await resp.json();

    const habilidades = data.abilities.map(a => a.ability.name);
    const stats = data.stats.map(s => `${s.stat.name}: ${s.base_stat}`);

    pokemonResultado.innerHTML = `
      <div class="poke-box">
        <img src="${data.sprites.front_default}" alt="${data.name}">
        <div>
          <h3>${data.name.toUpperCase()}</h3>
          <p>Altura: ${data.height} | Peso: ${data.weight}</p>
          <p>${habilidades.map(h => `<span class="badge">${h}</span>`).join("")}</p>
          <p>${stats.map(s => `<span class="badge">${s}</span>`).join("")}</p>
        </div>
      </div>
    `;
  } catch (error) {
    pokemonResultado.innerHTML = "<p>Error en la consulta</p>";
  }
}

pokemonInput.addEventListener("keydown", function(e) {
  if (e.key === "Enter") buscarPokemon();
});
