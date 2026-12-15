import { calculateEstimateTotals } from '../utils/estimateCalculations';
import { formatIndianNumber } from '../utils/formatCurrency';

export default function EstimateSummary({ items, gstPercent }) {
  const { subtotal, gstRate, gstAmount, total } = calculateEstimateTotals(
    items,
    gstPercent
  );

  return (
    <section className="mt-3 flex justify-end">
      {/* Aligned directly below Unit Price (INR) and Amount (INR) columns (38.9%) */}
      <div className="w-[38.9%] space-y-2.5 text-[13px]">
        <div className="grid grid-cols-2 items-center">
          <span className="px-3 text-right font-semibold text-[#000000]">
            Subtotal
          </span>
          <span className="px-3 text-right font-semibold text-[#000000] tabular-nums">
            {formatIndianNumber(subtotal)}
          </span>
        </div>
        <div className="grid grid-cols-2 items-center">
          <span className="px-3 text-right font-semibold text-[#000000]">
            GST ({gstRate}%)
          </span>
          <span className="px-3 text-right font-semibold text-[#000000] tabular-nums">
            {formatIndianNumber(gstAmount)}
          </span>
        </div>
        <div className="grid grid-cols-2 items-center pt-1 text-[14px]">
          <span className="px-3 text-right font-bold text-[#0B4199]">
            Total (INR)
          </span>
          <span className="px-3 text-right font-bold text-[#0B4199] tabular-nums">
            {formatIndianNumber(total)}
          </span>
        </div>
      </div>
    </section>
  );
}
