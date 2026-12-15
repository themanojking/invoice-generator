import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import logoUrl from '../assets/logo.png';
import {
  BRAND_COLORS,
  CLOSING_MESSAGE,
  COMPANY_INFO,
  ESTIMATE_TERMS,
} from '../constants/estimateConstants';
import { formatDisplayDate } from './dateUtils';
import {
  calculateEstimateTotals,
  calculateItemAmount,
} from './estimateCalculations';
import { formatIndianNumber } from './formatCurrency';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Builds a safe PDF filename in the format CustomerName_EST.pdf
 * or Estimate_EST.pdf when customer name is empty.
 */
export function buildEstimateFilename(customerName) {
  const raw = (customerName || '').trim();
  if (!raw) {
    return 'Estimate_EST.pdf';
  }
  const sanitized = Array.from(raw)
    .filter((ch) => ch.charCodeAt(0) >= 32)
    .join('')
    .replace(/\s+/g, '_')
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/_+/g, '_')
    .replace(/^[_.-]+|[_.-]+$/g, '');

  return sanitized ? `${sanitized}_EST.pdf` : 'Estimate_EST.pdf';
}

function loadImageAsDataUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 256;
      canvas.height = img.naturalHeight || 256;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Failed to load logo image'));
    img.src = url;
  });
}

/**
 * Generates and downloads an A4 PDF matching the fixed Kudanthai Infotech estimate layout.
 */
export async function generateEstimatePDF(estimateData) {
  const {
    customerName = '',
    customerPhone = '',
    estimateNumber = '',
    estimateDate = '',
    validUntil = '',
    items = [],
    gstPercent = 0,
  } = estimateData;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 15;
  const contentWidth = pageWidth - margin * 2; // 180mm
  const rightEdge = pageWidth - margin; // 195mm

  const primaryBlue = hexToRgb(BRAND_COLORS.documentBlue);
  const orangeDivider = hexToRgb(BRAND_COLORS.orangeDivider);
  const black = hexToRgb(BRAND_COLORS.mainText);
  const gray = hexToRgb(BRAND_COLORS.secondaryText);
  const white = hexToRgb(BRAND_COLORS.tableHeaderText);
  const borderLight = hexToRgb(BRAND_COLORS.borderLight);

  let y = margin;

  // --- HEADER SECTION ---
  // Logo centered vertically beside the 5-line company info block
  const logoSize = 23;
  const companyBlockHeight = 21; // ~4.6mm title + 4 * 4.1mm lines
  const logoY = y + (companyBlockHeight - logoSize) / 2;
  try {
    const logoDataUrl = await loadImageAsDataUrl(logoUrl);
    doc.addImage(logoDataUrl, 'PNG', margin, logoY, logoSize, logoSize, undefined, 'FAST');
  } catch {
    // Fallback if image cannot be loaded
  }

  const companyTextX = margin + logoSize + 4;
  let companyY = y + 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.setTextColor(...primaryBlue);
  doc.text(COMPANY_INFO.name.toUpperCase(), companyTextX, companyY);
  companyY += 4.6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(...gray);

  const companyLines = [
    COMPANY_INFO.tagline,
    COMPANY_INFO.location,
    COMPANY_INFO.webAndEmail,
    COMPANY_INFO.phone,
  ];

  companyLines.forEach((line) => {
    doc.text(line, companyTextX, companyY);
    companyY += 4.1;
  });

  // Right Side: ESTIMATE vertically centered with header block
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(22);
  doc.setTextColor(...primaryBlue);
  doc.text('ESTIMATE', rightEdge, y + 11.5, { align: 'right' });

  // Orange Divider Line
  const dividerY = Math.max(y + logoSize, companyY - 1) + 4;
  doc.setDrawColor(...orangeDivider);
  doc.setLineWidth(0.75);
  doc.line(margin, dividerY, rightEdge, dividerY);

  // --- CUSTOMER & ESTIMATE INFORMATION SECTION ---
  const infoStartY = dividerY + 8;

  // Left Side: Customer Information
  let leftY = infoStartY;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...black);
  doc.text('Estimate For:', margin, leftY);
  leftY += 5;

  const displayCustomerName = customerName.trim() || '—';
  const wrappedCustomerName = doc.splitTextToSize(displayCustomerName, 92);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...black);
  doc.text(wrappedCustomerName, margin, leftY);
  leftY += wrappedCustomerName.length * 4.6 + 0.4;

  const trimmedPhone = customerPhone.trim();
  const displayPhone = trimmedPhone
    ? /^phone:/i.test(trimmedPhone)
      ? trimmedPhone
      : `Phone: ${trimmedPhone}`
    : 'Phone: —';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...black);
  doc.text(displayPhone, margin, leftY);
  leftY += 5;

  // Right Side: Estimate Information
  let rightY = infoStartY;
  const metaRows = [
    { label: 'Estimate No:', value: estimateNumber || '—' },
    { label: 'Date:', value: formatDisplayDate(estimateDate) },
    { label: 'Valid Until:', value: formatDisplayDate(validUntil) },
    { label: 'Prepared By:', value: COMPANY_INFO.preparedBy },
  ];

  const metaLabelX = 126;
  metaRows.forEach((row) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...black);
    doc.text(row.label, metaLabelX, rightY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...black);
    doc.text(row.value, rightEdge, rightY, { align: 'right' });

    rightY += 5;
  });

  const tableStartY = Math.max(leftY, rightY) + 6;

  // --- ESTIMATE ITEMS TABLE ---
  const tableBody = items.map((item, idx) => [
    String(idx + 1),
    (item.description || '').trim() || '—',
    String(item.qty ?? 0),
    formatIndianNumber(item.unitPrice),
    formatIndianNumber(calculateItemAmount(item.qty, item.unitPrice)),
  ]);

  autoTable(doc, {
    startY: tableStartY,
    margin: { left: margin, right: margin, top: margin, bottom: margin },
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    head: [['#', 'Description', 'Qty', 'Unit Price (INR)', 'Amount (INR)']],
    body: tableBody,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9.5,
      textColor: black,
      lineColor: borderLight,
      lineWidth: 0.2,
      cellPadding: { top: 3, right: 3, bottom: 3, left: 3 },
      valign: 'middle',
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: primaryBlue,
      textColor: white,
      fontStyle: 'bold',
      fontSize: 9.5,
      lineColor: primaryBlue,
      lineWidth: 0.2,
      cellPadding: { top: 3.2, right: 3, bottom: 3.2, left: 3 },
    },
    bodyStyles: {
      fontStyle: 'normal',
      textColor: black,
    },
    columnStyles: {
      0: { cellWidth: 15, halign: 'center' },
      1: { cellWidth: 77, halign: 'left' },
      2: { cellWidth: 18, halign: 'center' },
      3: { cellWidth: 35, halign: 'right' },
      4: { cellWidth: 35, halign: 'right' },
    },
  });

  // --- AUTOMATIC CALCULATION SECTION ---
  const totals = calculateEstimateTotals(items, gstPercent);
  let cursorY = (doc.lastAutoTable?.finalY || tableStartY + 20) + 6;

  // Ensure calculation block doesn't clip at page bottom
  if (cursorY + 28 > pageHeight - margin) {
    doc.addPage();
    cursorY = margin;
  }

  // Labels right-aligned under Unit Price (125..160) & amounts under Amount (160..195)
  const summaryLabelRightX = 160 - 3;
  const summaryValueRightX = rightEdge - 3;

  // Row 1: Subtotal
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...black);
  doc.text('Subtotal', summaryLabelRightX, cursorY, { align: 'right' });
  doc.text(formatIndianNumber(totals.subtotal), summaryValueRightX, cursorY, {
    align: 'right',
  });
  cursorY += 6.5;

  // Row 2: GST
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...black);
  doc.text(`GST (${totals.gstRate}%)`, summaryLabelRightX, cursorY, {
    align: 'right',
  });
  doc.text(formatIndianNumber(totals.gstAmount), summaryValueRightX, cursorY, {
    align: 'right',
  });
  cursorY += 7;

  // Row 3: Total (INR) - Bold, Primary Blue, slightly stronger emphasis
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...primaryBlue);
  doc.text('Total (INR)', summaryLabelRightX, cursorY, { align: 'right' });
  doc.text(formatIndianNumber(totals.total), summaryValueRightX, cursorY, {
    align: 'right',
  });

  // --- NOTES / TERMS SECTION ---
  cursorY += 15;
  if (cursorY + 38 > pageHeight - margin) {
    doc.addPage();
    cursorY = margin;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...gray);
  doc.text('Notes / Terms:', margin, cursorY);
  cursorY += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(...gray);
  const termIndent = 5;
  ESTIMATE_TERMS.forEach((term, index) => {
    const wrapped = doc.splitTextToSize(term, contentWidth - termIndent);
    const blockHeight = wrapped.length * 4.5 + 1.2;
    if (cursorY + blockHeight > pageHeight - margin) {
      doc.addPage();
      cursorY = margin;
    }
    doc.text(`${index + 1}.`, margin, cursorY);
    doc.text(wrapped, margin + termIndent, cursorY);
    cursorY += blockHeight;
  });

  cursorY += 3.5;
  if (cursorY + 6 > pageHeight - margin) {
    doc.addPage();
    cursorY = margin;
  }
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...gray);
  doc.text(CLOSING_MESSAGE, margin, cursorY);

  const filename = buildEstimateFilename(customerName);
  doc.save(filename);
  return filename;
}
