import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { formatDisplayDate } from '../utils/dateUtils';
import {
  calculateEstimateTotals,
  calculateItemAmount,
} from '../utils/estimateCalculations';
import { formatIndianNumber, formatINR } from '../utils/formatCurrency';
import PDFDownload from './PDFDownload';

export default function EstimateEditor({
  estimate,
  onFieldChange,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
  onNewEstimate,
  onPdfDownloaded,
}) {
  const totals = calculateEstimateTotals(estimate.items, estimate.gstPercent);

  const handleNonNegativeChange = (rawValue, callback) => {
    if (rawValue === '') {
      callback(0);
      return;
    }
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed) || parsed < 0) {
      callback(0);
      return;
    }
    callback(parsed);
  };

  return (
    <div className="flex flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#001D59]">
          <Pencil className="h-4 w-4 text-[#019CF1]" />
          <span>Estimate Editor</span>
        </div>
        <button
          type="button"
          onClick={onNewEstimate}
          title="Start a new estimate with the next sequential number"
          className="inline-flex items-center gap-1.5 rounded border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#001D59] transition-colors hover:bg-[#F5F7FA]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>New Estimate</span>
        </button>
      </div>

      <div className="space-y-5 rounded border border-[#D1D5DB] bg-[#FFFFFF] p-4 sm:p-5">
        {/* Estimate Metadata Summary */}
        <div className="grid grid-cols-1 gap-3 rounded border border-[#E5E7EB] bg-[#F5F7FA] p-3 text-xs sm:grid-cols-2">
          <div>
            <label
              htmlFor="estimateNumber"
              className="mb-1 block font-medium text-[#6B7280]"
            >
              Estimate No
            </label>
            <input
              id="estimateNumber"
              type="text"
              value={estimate.estimateNumber}
              onChange={(e) => onFieldChange('estimateNumber', e.target.value)}
              placeholder="e.g. EST_2026_001"
              className="w-full rounded border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-bold text-[#001D59] tabular-nums outline-none focus:border-[#019CF1]"
            />
          </div>
          <div className="flex flex-col justify-center">
            <span className="block font-medium text-[#6B7280]">Valid Until</span>
            <span className="mt-1 font-semibold text-[#000000]">
              {formatDisplayDate(estimate.validUntil)}
            </span>
          </div>
        </div>

        {/* Customer & Date Fields */}
        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="customerName"
              className="mb-1 block text-xs font-semibold text-[#000000]"
            >
              Customer / Business Name
            </label>
            <input
              id="customerName"
              type="text"
              value={estimate.customerName}
              onChange={(e) => onFieldChange('customerName', e.target.value)}
              placeholder="e.g. Sri Murugan Textiles"
              className="w-full rounded border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] outline-none focus:border-[#019CF1]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="customerPhone"
                className="mb-1 block text-xs font-semibold text-[#000000]"
              >
                Customer Phone Number
              </label>
              <input
                id="customerPhone"
                type="tel"
                value={estimate.customerPhone}
                onChange={(e) => onFieldChange('customerPhone', e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className="w-full rounded border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] outline-none focus:border-[#019CF1]"
              />
            </div>

            <div>
              <label
                htmlFor="estimateDate"
                className="mb-1 block text-xs font-semibold text-[#000000]"
              >
                Estimate Date
              </label>
              <input
                id="estimateDate"
                type="date"
                value={estimate.estimateDate}
                onChange={(e) => onFieldChange('estimateDate', e.target.value)}
                className="w-full rounded border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-2 text-sm text-[#000000] outline-none focus:border-[#019CF1]"
              />
            </div>
          </div>
        </div>

        {/* Estimate Items Section */}
        <div className="border-t border-[#E5E7EB] pt-4">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#001D59]">
              Estimate Items
            </h2>
            <span className="text-xs font-medium text-[#6B7280]">
              {estimate.items.length}{' '}
              {estimate.items.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="space-y-3">
            {estimate.items.map((item, index) => {
              const amount = calculateItemAmount(item.qty, item.unitPrice);
              return (
                <div
                  key={item.id}
                  className="rounded border border-[#E5E7EB] bg-[#F5F7FA] p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#001D59]">
                      Item #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      disabled={estimate.items.length <= 1}
                      title={
                        estimate.items.length <= 1
                          ? 'At least one item is required'
                          : 'Remove item'
                      }
                      className="inline-flex items-center gap-1 rounded p-1 text-xs font-medium text-[#6B7280] transition-colors hover:bg-[#FEE2E2] hover:text-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#6B7280]">
                        Description
                      </label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          onUpdateItem(item.id, 'description', e.target.value)
                        }
                        placeholder="Service or item description"
                        className="w-full rounded border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1.5 text-sm text-[#000000] outline-none focus:border-[#019CF1]"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#6B7280]">
                          QTY
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={item.qty}
                          onChange={(e) =>
                            handleNonNegativeChange(e.target.value, (val) =>
                              onUpdateItem(item.id, 'qty', val)
                            )
                          }
                          className="w-full rounded border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1.5 text-sm text-[#000000] tabular-nums outline-none focus:border-[#019CF1]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#6B7280]">
                          Unit Price (INR)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleNonNegativeChange(e.target.value, (val) =>
                              onUpdateItem(item.id, 'unitPrice', val)
                            )
                          }
                          className="w-full rounded border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1.5 text-sm text-[#000000] tabular-nums outline-none focus:border-[#019CF1]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#6B7280]">
                          Amount (INR)
                        </label>
                        <div className="flex h-[34px] items-center justify-end rounded border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 text-sm font-semibold text-[#000000] tabular-nums">
                          {formatIndianNumber(amount)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Item Button */}
          <button
            type="button"
            onClick={onAddItem}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded border border-dashed border-[#019CF1] bg-[#FFFFFF] px-3 py-2 text-sm font-semibold text-[#001D59] transition-colors hover:bg-[#F0F9FF]"
          >
            <Plus className="h-4 w-4 text-[#019CF1]" />
            <span>Add Item</span>
          </button>
        </div>

        {/* GST & Summary Controls */}
        <div className="border-t border-[#E5E7EB] pt-4">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="gstPercent"
              className="text-xs font-semibold text-[#000000]"
            >
              GST Percentage (%)
            </label>
            <input
              id="gstPercent"
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={estimate.gstPercent}
              onChange={(e) =>
                handleNonNegativeChange(e.target.value, (val) =>
                  onFieldChange('gstPercent', Math.min(val, 100))
                )
              }
              className="w-24 rounded border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1.5 text-right text-sm font-semibold text-[#000000] tabular-nums outline-none focus:border-[#019CF1]"
            />
          </div>

          <div className="mt-3 space-y-1.5 rounded border border-[#E5E7EB] bg-[#F5F7FA] p-3 text-xs">
            <div className="flex justify-between text-[#000000]">
              <span className="font-semibold">Subtotal</span>
              <span className="font-semibold tabular-nums">
                {formatINR(totals.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#000000]">
              <span className="font-semibold">GST ({totals.gstRate}%)</span>
              <span className="font-semibold tabular-nums">
                {formatINR(totals.gstAmount)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#D1D5DB] pt-1.5 text-sm font-bold text-[#001D59]">
              <span>Total (INR)</span>
              <span className="tabular-nums">{formatINR(totals.total)}</span>
            </div>
          </div>
        </div>

        {/* Download PDF Action */}
        <div className="flex flex-col gap-2 border-t border-[#E5E7EB] pt-4">
          <PDFDownload estimate={estimate} onDownloaded={onPdfDownloaded} />
        </div>
      </div>
    </div>
  );
}
