function parseCSV(text: string) {
  const rows: string[][] = [];
  const lines = text.split("\n");
  for (const line of lines) {
    const cols: string[] = [];
    let current = "";
    let inQuotes = false;
    for (const char of line) {
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        cols.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    cols.push(current.trim());
    rows.push(cols);
  }
  return rows;
}

export default async function Home() {
  const url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRNimbJV6Qm5X9AhYAgiIy17F2u4CPH5cuARAvQlRrMwVylOESToDl3UmjVWKuJzaXYqJx5fGk8YCU4/pub?gid=1785048953&single=true&output=csv";

  const res = await fetch(url, { next: { revalidate: 60 } });
  const text = await res.text();
  const rows = parseCSV(text);
  const dataRows = rows.slice(1).filter(r => r[5]?.trim());

  const ninos = dataRows.map(cols => ({
    padre: `${cols[0]} ${cols[1]}`.trim(),
    nombreNino: cols[5],
    fechaNac: cols[6],
    edad: cols[21],
    nivel: cols[7],
    abonado: cols[8],
    notas: cols[9],
    formato: cols[10],
    semanas: cols[11],
    autobus: cols[12],
    madrugadores: cols[13],
    piscina: cols[14],
    pagado: cols[15],
  }));

  const conAlergias = ninos.filter(n => n.notas && n.notas.length > 3 && !n.notas.toLowerCase().includes("amigo") && !n.notas.toLowerCase().includes("gustar") && !n.notas.toLowerCase().includes("grupo") && !n.notas.toLowerCase().includes("cole"));

  return (
    <div>
      <h1 className="text-3xl font-bold mb-1">🏠 Panel principal</h1>
      <p className="text-gray-500 mb-6">{ninos.length} inscritos en total</p>

      <div className="grid grid-cols-2 gap-4 mb-8 md:grid-cols-4">
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <p className="text-4xl font-bold text-green-600">{ninos.length}</p>
          <p className="text-gray-500 mt-1">Inscritos</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <p className="text-4xl font-bold text-blue-600">{ninos.filter(n => n.formato?.includes("Completa")).length}</p>
          <p className="text-gray-500 mt-1">Jornada completa</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <p className="text-4xl font-bold text-yellow-600">{ninos.filter(n => n.formato?.includes("Media")).length}</p>
          <p className="text-gray-500 mt-1">Media jornada</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <p className="text-4xl font-bold text-red-500">{conAlergias.length}</p>
          <p className="text-gray-500 mt-1">Con alergias/notas</p>
        </div>
      </div>

      <h2 className="text-xl font-bold mb-3">👦 Todos los inscritos</h2>
      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full border-collapse">
          <thead className="bg-green-600 text-white">
            <tr>
              <th className="p-3 text-left">Niño/a</th>
              <th className="p-3 text-left">Edad</th>
              <th className="p-3 text-left">Formato</th>
              <th className="p-3 text-left">Semanas</th>
              <th className="p-3 text-left">⚠️ Notas</th>
              <th className="p-3 text-left">Pago</th>
            </tr>
          </thead>
          <tbody>
            {ninos.map((n, i) => (
              <tr key={i} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                <td className="p-3 font-medium">{n.nombreNino}</td>
                <td className="p-3">{n.edad} años</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${n.formato?.includes("Media") ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"}`}>
                    {n.formato?.includes("Media") ? "Media" : "Completa"}
                  </span>
                </td>
                <td className="p-3 text-sm text-gray-600">{n.semanas}</td>
                <td className="p-3 text-sm text-orange-600">{n.notas}</td>
                <td className="p-3 text-sm font-medium">{n.pagado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}