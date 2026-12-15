import { CLOSING_MESSAGE, ESTIMATE_TERMS } from '../constants/estimateConstants';

export default function EstimateTerms() {
  return (
    <footer className="mt-10 space-y-2">
      <h2 className="text-[12.5px] font-bold text-[#6B7280]">
        Notes / Terms:
      </h2>
      <ol className="space-y-1.5 text-[11.5px] font-semibold leading-relaxed text-[#6B7280]">
        {ESTIMATE_TERMS.map((term, index) => (
          <li key={index} className="grid grid-cols-[18px_1fr] gap-x-1">
            <span className="tabular-nums">{index + 1}.</span>
            <span>{term}</span>
          </li>
        ))}
      </ol>
      <p className="pt-3 text-[12.5px] font-semibold text-[#6B7280]">
        {CLOSING_MESSAGE}
      </p>
    </footer>
  );
}
