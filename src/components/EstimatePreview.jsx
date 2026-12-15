import { useEffect, useRef, useState } from 'react';
import { Eye } from 'lucide-react';
import CustomerDetails from './CustomerDetails';
import EstimateHeader from './EstimateHeader';
import EstimateItemsTable from './EstimateItemsTable';
import EstimateSummary from './EstimateSummary';
import EstimateTerms from './EstimateTerms';

const A4_WIDTH_PX = 794;
const A4_MIN_HEIGHT_PX = 1123;

export default function EstimatePreview({ estimate }) {
  const containerRef = useRef(null);
  const docRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [docHeight, setDocHeight] = useState(A4_MIN_HEIGHT_PX);

  useEffect(() => {
    const containerEl = containerRef.current;
    const docEl = docRef.current;
    if (!containerEl || !docEl) return;

    const updateMetrics = () => {
      const availableWidth = containerEl.clientWidth;
      if (availableWidth > 0) {
        setScale(Math.min(1, availableWidth / A4_WIDTH_PX));
      }
      const measuredHeight = docEl.scrollHeight || A4_MIN_HEIGHT_PX;
      setDocHeight(Math.max(A4_MIN_HEIGHT_PX, measuredHeight));
    };

    updateMetrics();

    const observer = new ResizeObserver(updateMetrics);
    observer.observe(containerEl);
    observer.observe(docEl);

    return () => observer.disconnect();
  }, [estimate]);

  const scaledWidth = Math.round(A4_WIDTH_PX * scale);
  const scaledHeight = Math.ceil(docHeight * scale);

  return (
    <div className="flex flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#001D59]">
          <Eye className="h-4 w-4 text-[#019CF1]" />
          <span>Live Estimate Preview (A4)</span>
        </div>
        <span className="text-xs font-medium text-[#6B7280]">
          Fixed Business Layout
        </span>
      </div>

      {/* Proportionally scales the A4 sheet to fit any screen without clipping */}
      <div ref={containerRef} className="w-full overflow-hidden pb-2">
        <div
          className="mx-auto"
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
          }}
        >
          <div
            ref={docRef}
            style={{
              width: `${A4_WIDTH_PX}px`,
              minHeight: `${A4_MIN_HEIGHT_PX}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="border border-[#D1D5DB] bg-[#FFFFFF] p-[56px] shadow-sm"
          >
            <EstimateHeader />
            <CustomerDetails
              customerName={estimate.customerName}
              customerPhone={estimate.customerPhone}
              estimateNumber={estimate.estimateNumber}
              estimateDate={estimate.estimateDate}
              validUntil={estimate.validUntil}
            />
            <EstimateItemsTable items={estimate.items} />
            <EstimateSummary
              items={estimate.items}
              gstPercent={estimate.gstPercent}
            />
            <EstimateTerms />
          </div>
        </div>
      </div>
    </div>
  );
}
