import { COMPANY_INFO } from '../constants/estimateConstants';
import { formatDisplayDate } from '../utils/dateUtils';

export default function CustomerDetails({
  customerName,
  customerPhone,
  estimateNumber,
  estimateDate,
  validUntil,
}) {
  const trimmedPhone = customerPhone.trim();
  const formattedPhone = trimmedPhone
    ? /^phone:/i.test(trimmedPhone)
      ? trimmedPhone
      : `Phone: ${trimmedPhone}`
    : 'Phone: —';

  return (
    <section className="mt-6 flex items-start justify-between gap-8">
      {/* Left Side - Customer Information */}
      <div className="max-w-[52%] space-y-1 text-[13px]">
        <p className="font-bold leading-snug text-[#000000]">Estimate For:</p>
        <p className="[overflow-wrap:anywhere] font-semibold leading-snug text-[#000000]">
          {customerName.trim() || '—'}
        </p>
        <p className="font-semibold leading-snug text-[#000000]">
          {formattedPhone}
        </p>
      </div>

      {/* Right Side - Estimate Information */}
      <div className="w-[260px] shrink-0 space-y-1 text-[13px]">
        <div className="flex items-center justify-between gap-4 leading-snug">
          <span className="font-bold text-[#000000]">Estimate No:</span>
          <span className="font-semibold text-[#000000] tabular-nums">
            {estimateNumber || '—'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 leading-snug">
          <span className="font-bold text-[#000000]">Date:</span>
          <span className="font-semibold text-[#000000]">
            {formatDisplayDate(estimateDate)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 leading-snug">
          <span className="font-bold text-[#000000]">Valid Until:</span>
          <span className="font-semibold text-[#000000]">
            {formatDisplayDate(validUntil)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 leading-snug">
          <span className="font-bold text-[#000000]">Prepared By:</span>
          <span className="font-semibold text-[#000000]">
            {COMPANY_INFO.preparedBy}
          </span>
        </div>
      </div>
    </section>
  );
}
