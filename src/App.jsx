import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import EstimateEditor from './components/EstimateEditor';
import EstimatePreview from './components/EstimatePreview';
import PDFDownload from './components/PDFDownload';
import { DEFAULT_ITEMS, VALIDITY_DAYS } from './constants/estimateConstants';
import { addDaysToISODate, getTodayISODate } from './utils/dateUtils';
import {
  generateNextEstimateNumber,
  getInitialEstimateNumber,
} from './utils/estimateNumber';

const DRAFT_STORAGE_KEY = 'ki_estimate_draft_v1';

function createFreshEstimate(estimateNumber) {
  const today = getTodayISODate();
  return {
    customerName: '',
    customerPhone: '',
    estimateNumber,
    estimateDate: today,
    validUntil: addDaysToISODate(today, VALIDITY_DAYS),
    items: DEFAULT_ITEMS.map((item) => ({ ...item })),
    gstPercent: 0,
  };
}

function loadInitialDraft() {
  const fallbackNumber = getInitialEstimateNumber();
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      return createFreshEstimate(fallbackNumber);
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createFreshEstimate(fallbackNumber);
    }

    const validEstimateNumber =
      typeof parsed.estimateNumber === 'string' &&
      parsed.estimateNumber.trim().length > 0
        ? parsed.estimateNumber
        : fallbackNumber;

    const estimateDate =
      typeof parsed.estimateDate === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(parsed.estimateDate)
        ? parsed.estimateDate
        : getTodayISODate();

    const items =
      Array.isArray(parsed.items) && parsed.items.length > 0
        ? parsed.items.map((item, idx) => ({
            id: item.id || `item-${Date.now()}-${idx}`,
            description:
              typeof item.description === 'string' ? item.description : '',
            qty: Number(item.qty) >= 0 ? Number(item.qty) : 0,
            unitPrice: Number(item.unitPrice) >= 0 ? Number(item.unitPrice) : 0,
          }))
        : DEFAULT_ITEMS.map((item) => ({ ...item }));

    return {
      customerName:
        typeof parsed.customerName === 'string' ? parsed.customerName : '',
      customerPhone:
        typeof parsed.customerPhone === 'string' ? parsed.customerPhone : '',
      estimateNumber: validEstimateNumber,
      estimateDate,
      validUntil: addDaysToISODate(estimateDate, VALIDITY_DAYS),
      items,
      gstPercent: Number(parsed.gstPercent) >= 0 ? Number(parsed.gstPercent) : 0,
    };
  } catch {
    return createFreshEstimate(fallbackNumber);
  }
}

export default function App() {
  const [estimate, setEstimate] = useState(loadInitialDraft);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(estimate));
    } catch {
      // Ignore storage errors
    }
  }, [estimate]);

  const handleFieldChange = (field, value) => {
    setEstimate((prev) => {
      if (field === 'estimateDate') {
        return {
          ...prev,
          estimateDate: value,
          validUntil: addDaysToISODate(value, VALIDITY_DAYS),
        };
      }
      return {
        ...prev,
        [field]: value,
      };
    });
  };

  const handleAddItem = () => {
    setEstimate((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          description: '',
          qty: 1,
          unitPrice: 0,
        },
      ],
    }));
  };

  const handleUpdateItem = (id, field, value) => {
    setEstimate((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleRemoveItem = (id) => {
    setEstimate((prev) => {
      if (prev.items.length <= 1) return prev;
      return {
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      };
    });
  };

  const handleNewEstimate = () => {
    const nextNumber = generateNextEstimateNumber(estimate.estimateNumber);
    setEstimate(createFreshEstimate(nextNumber));
    setStatusMessage(`Started new estimate ${nextNumber}`);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handlePdfDownloaded = (filename) => {
    setStatusMessage(`Downloaded ${filename}`);
    setTimeout(() => setStatusMessage(''), 4000);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#000000]">
      {/* Top Application Bar */}
      <header className="border-b border-[#D1D5DB] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[#001D59] text-[#FFFFFF]">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-[#001D59]">
                Kudanthai Infotech
              </h1>
              <p className="text-xs font-medium text-[#6B7280]">
                Estimate Generator
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {statusMessage && (
              <span className="hidden text-xs font-semibold text-[#019CF1] sm:inline">
                {statusMessage}
              </span>
            )}
            <PDFDownload
              estimate={estimate}
              onDownloaded={handlePdfDownloaded}
            />
          </div>
        </div>
      </header>

      {/* Main Two-Section Workspace */}
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[440px_minmax(0,1fr)] xl:items-start">
          <EstimateEditor
            estimate={estimate}
            onFieldChange={handleFieldChange}
            onAddItem={handleAddItem}
            onUpdateItem={handleUpdateItem}
            onRemoveItem={handleRemoveItem}
            onNewEstimate={handleNewEstimate}
            onPdfDownloaded={handlePdfDownloaded}
          />
          <EstimatePreview estimate={estimate} />
        </div>
      </main>
    </div>
  );
}
