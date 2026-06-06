"use client";
import { useState, useEffect } from "react";

function parseCSV(text: string) {
  const rows: string[][] = [];
  const lines = text.split("\n");
  for (const line of lines) {
    const cols: string[] = [];
    let current = "";
    let inQuotes = false;
    for (const char of line) {
      if (char === '"') { inQuotes = !inQuotes; }
      else if (char === "," && !inQuotes) { cols.push(current.trim()); current = ""; }
      else { current += char; }
    }
    cols.push(current.trim());
    rows.push(cols);
  }
  return rows;
}

const GRUPOS = [
  { id: "peque", label: "Tropa Peque", años: [2021, 2022], color: "bg-pink-100 text-pink-800 border-pink-200" },
  { id: "mini", label: "Mini Aventureros", años: [2018, 2019, 2020], color: "bg-blue-100 text-blue-800 border-blue-200" },
  { id: "titanes", label: "Titanes", años: [2015, 2016, 2017], color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  { id: "exploradores", label: "Exploradores", años: [2012, 2013, 2014], color: "bg-green-100 text-green-800 border-green-200" },
  { id: "elite", label: "Élite", años: [2009, 2010, 2011], color: "bg-purple-100 text-purple-800 border-purple-200" },
];

const SEMANAS = [
  { label: "Semana 1 — 22 Jun", key: "22 de Junio" },
  { label: "Semana 2 — 29 Jun", key: "29 de junio" },
  { label: "Semana 3 — 6 Jul", key: "6 al" },
  { label: "Semana 4 — 13 Jul", key: "13 al 17" },
  { label: "Semana 5 — 20 Jul", key: "20 al 24" },
  { label: "Semana 6 — 27 Jul", key: "27 al 31" },
  { label: "Semana 7 — 3 Ago", key: "3 al 7" },
  { label: "Semana 8 — 10 Ago", key: "10 al 14" },
  { label: "Semana 9 — 17 Ago", key: "17 al 21" },
  { label: "Semana 10 — 24 Ago", key: "24 al 28" },
  { label: "Semana 11 — 31 Ago", key: "31 de agosto" },
];

function getGrupoDefault(fechaNac: string) {
  if (!fechaNac) return "peque";
  const año = new Date(fechaNac.split("/").reverse().join("-")).getFullYear();
  const grupo = GRUPOS.find(g => g.años.includes(año));
  return grupo?.id || "peque";
}

export default function SemanasPage() {
  const [ninos, setNinos] = useState<any[]>([]);
  const [semanaActiva, setSemanaActiva] = useState(SEMANAS[0].key);
  const [cambios, setCambios] = useState<Record<string, string>>({});
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);

  useEffect(() => {
    const url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRNimbJV6Qm5X9AhYAgiIy17F2u4CPH5cuARAvQlRrMwVylOESToDl3UmjVWKuJzaXYqJx5fGk8YCU4/pub?gid=1785048953&single=true&output=csv";
    fetch(url).then(r => r.text()).then(text => {
      const rows = parseCSV(text);
      const data = rows.slice(1).filter(r => r[5]?.trim()).map(cols => ({
        nombre: cols[5],
        fechaNac: cols[6],
        formato: cols[10],
        semanas: cols[11],
        año: cols[6] ? new Date(cols[6].split("/").reverse().join("-")).getFullYear() : null,
      }));
      setNinos(data);

      const guardados = localStorage.getItem("grupos_campus");
      if (guardados) setCambios(JSON.parse(guardados));
    });
  }, []);

  const getGrupo = (nino: any, semana: string) => {
    const key = `${nino.nombre}__${semana}`;
    return cambios[key] || getGrupoDefault(nino.fechaNac);
  };

  const moverNino = (nino: any, semana: string, nuevoGrupo: string) => {
    const key = `${nino.nombre}__${semana}`;
    const nuevos = { ...cambios, [key]: nuevoGrupo };
    setCambios(nuevos);
    localStorage.setItem("grupos_campus", JSON.stringify(nuevos));
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2000);
  };

  const semana = SEMANAS.find(s => s.key === semanaActiva)!;
  const ninosSemana = ninos.filter(n => n.semanas?.includes(semanaActiva));

  return (
    <div>
      <h1 className="text-3xl font-bold mb-1">📅 Semanas y grupos</h1>
      <p className="text-gray-500 mb-4">Haz click en el grupo de un niño para moverlo</p>

      {/* Selector de semana */}
      <div className="flex flex-wrap gap-2 mb-6">
        {SEMANAS.map(s => {
          const count = ninos.filter(n => n.semanas?.includes(s.key)).length;
          if (count === 0) return null;
          return (
            <button
              key={s.key}
              onClick={() => setSemanaActiva(s.key)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${semanaActiva === s.key ? "bg-green-600 text-white" : "bg-white text-gray-700 hover:bg-green-50 border"}`}
            >
              {s.label} ({count})
            </button>
          );
        })}
      </div>

      {guardado && (
        <div className="mb-4 bg-green-100 text-green-700 px-4 py-2 rounded-lg">
          ✅ Cambio guardado
        </div>
      )}

      {/* Grupos */}
      <h2 className="text-xl font-bold mb-3">{semana.label} — {ninosSemana.length} niños</h2>
      <div className="grid gap-4">
        {GRUPOS.map(grupo => {
          const ninosGrupo = ninosSemana.filter(n => getGrupo(n, semanaActiva) === grupo.id);
          return (
            <div key={grupo.id} className="bg-white rounded-xl shadow p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg">{grupo.label}</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-bold border ${grupo.color}`}>
                  {ninosGrupo.length} niños
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {ninosGrupo.length === 0 && (
                  <p className="text-gray-400 text-sm italic">Sin niños en este grupo</p>
                )}
                {ninosGrupo.map((n, i) => (
                  <div key={i} className="relative group">
                    <span className={`px-3 py-1 rounded-lg text-sm border cursor-pointer hover:opacity-80 ${grupo.color}`}>
                      {n.nombre} ({n.año})
                    </span>
                    {/* Menú para mover */}
                    <div className="absolute hidden group-hover:flex flex-col bg-white shadow-lg rounded-lg z-10 mt-1 min-w-40 border">
                      <p className="text-xs text-gray-500 px-3 pt-2 pb-1 font-medium">Mover a...</p>
                      {GRUPOS.filter(g => g.id !== grupo.id).map(g => (
                        <button
                          key={g.id}
                          onClick={() => moverNino(n, semanaActiva, g.id)}
                          className="text-left px-3 py-2 text-sm hover:bg-gray-50"
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}