import logo from '../assets/logo.png';
import { COMPANY_INFO } from '../constants/estimateConstants';

export default function EstimateHeader() {
  return (
    <header>
      <div className="flex items-center justify-between gap-6">
        {/* Left Side - Logo centered vertically beside Fixed Company Information */}
        <div className="flex items-center gap-4">
          <img
            src={logo}
            alt="Kudanthai Infotech Logo"
            className="h-[92px] w-[92px] shrink-0 object-contain"
          />
          <div className="space-y-0.5">
            <h1 className="text-[19px] font-bold uppercase leading-tight tracking-wide text-[#0B4199]">
              {COMPANY_INFO.name}
            </h1>
            <p className="text-[12px] font-semibold leading-snug text-[#6B7280]">
              {COMPANY_INFO.tagline}
            </p>
            <p className="text-[12px] font-semibold leading-snug text-[#6B7280]">
              {COMPANY_INFO.location}
            </p>
            <p className="text-[12px] font-semibold leading-snug text-[#6B7280]">
              {COMPANY_INFO.webAndEmail}
            </p>
            <p className="text-[12px] font-semibold leading-snug text-[#6B7280]">
              {COMPANY_INFO.phone}
            </p>
          </div>
        </div>

        {/* Right Side - Document Title */}
        <div className="text-right">
          <span className="text-[28px] font-semibold leading-none tracking-wide text-[#0B4199]">
            ESTIMATE
          </span>
        </div>
      </div>

      {/* Horizontal Orange Divider */}
      <hr className="mt-4 border-0 border-t-[2.5px] border-[#E46901]" />
    </header>
  );
}
