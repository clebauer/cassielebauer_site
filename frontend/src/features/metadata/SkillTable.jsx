import { useState } from "react";
import StarRating from "./StarRating";

// one skill card: a real table with a caption, sortable by name or by level.
// the sort buttons live inside the column headers so keyboards and screen readers get them for free.

const ORDERS = {
  level: (a, b) => b.level - a.level || a.name.localeCompare(b.name),
  name: (a, b) => a.name.localeCompare(b.name),
};

export default function SkillTable({ id, title, label, items, color }) {
  const [sort, setSort] = useState("level");
  const rows = [...items].sort(ORDERS[sort]);

  const header = (key, text) => (
    <th scope="col" aria-sort={sort === key ? "ascending" : "none"}>
      <button type="button" className="md-sort" onClick={() => setSort(key)}>
        {text}
        <span aria-hidden="true" className="md-sort-mark">{sort === key ? "▾" : ""}</span>
      </button>
    </th>
  );

  return (
    <section className="md-card" id={id} style={{ "--md-color": color }} tabIndex={-1}>
      <h2>{title}</h2>
      <table className="md-table">
        <caption className="visually-hidden">
          {title}: {label}, rated out of 10. Sorted by {sort === "level" ? "level, highest first" : "name"}.
        </caption>
        <thead>
          <tr>
            {header("name", label)}
            {header("level", "Skill level")}
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.name}>
              <th scope="row">
                {item.link ? <a href={item.link}>{item.name}</a> : item.name}
              </th>
              <td>
                <StarRating level={item.level} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}