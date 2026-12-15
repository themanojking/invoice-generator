import { calculateItemAmount } from '../utils/estimateCalculations';
import { formatIndianNumber } from '../utils/formatCurrency';

export default function EstimateItemsTable({ items }) {
  return (
    <section className="mt-6">
      <table className="w-full table-fixed border-collapse text-[12.5px]">
        <colgroup>
          <col className="w-[8.3%]" />
          <col className="w-[42.8%]" />
          <col className="w-[10%]" />
          <col className="w-[19.45%]" />
          <col className="w-[19.45%]" />
        </colgroup>
        <thead>
          <tr className="bg-[#0B4199] text-[#FFFFFF]">
            <th className="whitespace-nowrap border border-[#0B4199] px-2.5 py-2.5 text-center align-middle font-bold">
              #
            </th>
            <th className="border border-[#0B4199] px-3 py-2.5 text-left align-middle font-bold">
              Description
            </th>
            <th className="whitespace-nowrap border border-[#0B4199] px-2.5 py-2.5 text-center align-middle font-bold">
              Qty
            </th>
            <th className="whitespace-nowrap border border-[#0B4199] px-3 py-2.5 text-right align-middle font-bold">
              Unit Price (INR)
            </th>
            <th className="whitespace-nowrap border border-[#0B4199] px-3 py-2.5 text-right align-middle font-bold">
              Amount (INR)
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => {
            const amount = calculateItemAmount(item.qty, item.unitPrice);
            return (
              <tr key={item.id} className="bg-[#FFFFFF]">
                <td className="border border-[#D1D5DB] px-2.5 py-2.5 text-center align-middle font-semibold text-[#000000] tabular-nums">
                  {index + 1}
                </td>
                <td className="[overflow-wrap:anywhere] border border-[#D1D5DB] px-3 py-2.5 text-left align-middle font-semibold text-[#000000]">
                  {item.description.trim() || '—'}
                </td>
                <td className="border border-[#D1D5DB] px-2.5 py-2.5 text-center align-middle font-semibold text-[#000000] tabular-nums">
                  {item.qty}
                </td>
                <td className="whitespace-nowrap border border-[#D1D5DB] px-3 py-2.5 text-right align-middle font-semibold text-[#000000] tabular-nums">
                  {formatIndianNumber(item.unitPrice)}
                </td>
                <td className="whitespace-nowrap border border-[#D1D5DB] px-3 py-2.5 text-right align-middle font-semibold text-[#000000] tabular-nums">
                  {formatIndianNumber(amount)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
