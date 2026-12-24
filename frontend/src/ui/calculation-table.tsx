import clsx from "clsx";

type CalculationTableProps = {
  rows: { label: string; value: string }[];
  total: { label: string; value: string; result: "over" | "under" };
};

export function CalculationTable({ rows, total }: CalculationTableProps) {
  return (
    <table className="w-full border-collapse tabular-nums">
      <tbody>
        {rows.map(({ label, value }) => (
          <tr key={label} className="border-border border-b">
            <th scope="row" className="py-3 text-left font-normal">
              {label}
            </th>
            <td className="py-3 text-right font-semibold">{value}</td>
          </tr>
        ))}
        <tr
          className={clsx(
            "font-bold",
            total.result === "over"
              ? "text-status-critical"
              : "text-status-success",
          )}
        >
          <th scope="row" className="py-3 text-left">
            {total.label}
          </th>
          <td className="py-3 text-right">{total.value}</td>
        </tr>
      </tbody>
    </table>
  );
}
