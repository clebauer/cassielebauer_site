// personal bests. "TBD" just means "no time yet".

export default function CubeTable({ id, title, rows, color }) {
  return (
    <section className="md-card" id={id} style={{ "--md-color": color }} tabIndex={-1}>
      <h2>{title}</h2>
      <table className="md-table md-table--cubes">
        <caption className="visually-hidden">{title}: personal best times by cube and variety</caption>
        <thead>
          <tr>
            <th scope="col">Cube</th>
            <th scope="col">Variety</th>
            <th scope="col">Personal best</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r.cube}-${r.variety}`}>
              <th scope="row">{r.cube}</th>
              <td>{r.variety}</td>
              <td className={r.best === "TBD" ? "md-tbd" : ""}>{r.best}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}