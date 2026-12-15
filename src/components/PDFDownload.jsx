import { useState } from 'react';
import { Download } from 'lucide-react';
import { markEstimateNumberIssued } from '../utils/estimateNumber';
import { generateEstimatePDF } from '../utils/pdfGenerator';

export default function PDFDownload({ estimate, onDownloaded }) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const filename = await generateEstimatePDF(estimate);
      markEstimateNumberIssued(estimate.estimateNumber);
      if (onDownloaded) {
        onDownloaded(filename);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={isGenerating}
      className="inline-flex items-center justify-center gap-2 rounded bg-[#001D59] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#002875] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Download className="h-4 w-4" />
      <span>{isGenerating ? 'Generating PDF...' : 'Download PDF'}</span>
    </button>
  );
}
