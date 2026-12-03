import { useEffect, useRef, useState } from "react";
import { FiX, FiDownload, FiFileText, FiImage } from "react-icons/fi";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import customFont from "../../assets/candara-font-family/Candara_Bold.ttf";

const PreviewFinalWorkOrderModel = ({ isOpen, onClose, workOrder }) => {
  const previewRef = useRef(null);
  const [downloading, setDownloading] = useState("");
  const apiUrl = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen || !workOrder) return null;

  const formatAmount = (amount) =>
    (Number(amount) || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatDate = (date) => {
    if (!date) return "-";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return date;
    return parsedDate.toLocaleDateString("en-IN");
  };

  const printer = workOrder;
  const orderNumber = workOrder.fwo_number || workOrder.fwo_id || "-";
  const subtotal = Number(workOrder.fwo_subtotal) || 0;
  const adjustment = Number(workOrder.fwo_adjustment_amount) || 0;
  const grandTotal =
    workOrder.fwo_grand_total != null
      ? Number(workOrder.fwo_grand_total)
      : Math.max(0, subtotal + adjustment);
  const paidAmount = Number(workOrder.fwo_paid_amount) || 0;
  const balanceAmount =
    workOrder.fwo_balance_amount != null
      ? Number(workOrder.fwo_balance_amount)
      : grandTotal - paidAmount;

  const workItems =
    workOrder.work_items || workOrder.woi_items || workOrder.items || [];
  const getMediaItems = (item) =>
    item.media_items || item.work_order_media || item.printer_media || [];

  const getImageUrl = (path) => {
    if (!path) return "";
    if (/^(https?:\/\/|data:)/i.test(path)) {
      return path;
    }

    return `${apiUrl?.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  };

  const getArea = (item) => {
    const media = getMediaItems(item);
    if (media.length) {
      return media.reduce(
        (sum, m) => sum + (Number(m.woim_area ?? m.woi_area ?? m.area) || 0),
        0,
      );
    }

    return Number(item.woi_area ?? item.total_area ?? 0);
  };

  const getAmount = (item) => {
    const media = getMediaItems(item);
    if (media.length) {
      return media.reduce((sum, m) => {
        const area = Number(m.woim_area ?? m.woi_area ?? m.area) || 0;
        const rate = Number(m.pmm_price ?? m.price ?? m.rate) || 0;
        return sum + area * rate;
      }, 0);
    }

    if (item.amount != null) {
      return Number(item.amount) || 0;
    }

    return getArea(item) * (Number(item.pmm_price ?? item.rate) || 0);
  };

  const capturePreview = async () => {
    const element = previewRef.current;
    if (!element) {
      throw new Error("Work order preview is not available.");
    }

    // Wait for all preview images to load.
    const images = Array.from(element.querySelectorAll("img"));

    await Promise.all(
      images.map(async (img) => {
        if (!img.complete) {
          await new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        }

        if (img.decode && img.naturalWidth > 0) {
          await img.decode().catch(() => {});
        }

        if (img.src && img.naturalWidth === 0) {
          console.warn("Image failed to load:", img.src);
        }
      }),
    );

    return await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: "#ffffff",
      logging: true,
      imageTimeout: 30000,
      scrollX: 0,
      scrollY: 0,
      onclone: (clonedDocument) => {
        const clonedPreview = clonedDocument.querySelector(
          "[data-work-order-preview]",
        );

        if (clonedPreview) {
          clonedPreview.style.backgroundColor = "#ffffff";
          clonedPreview.style.color = "#1f2937";
        }
      },
    });
  };

  const downloadImage = async () => {
    try {
      setDownloading("image");
      const canvas = await capturePreview();
      const imageData = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `Work-Order-${orderNumber}.png`;
      link.href = imageData;

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert(`Unable to download image: ${error.message}`);
    } finally {
      setDownloading("");
    }
  };

  const loadCustomFont = async (pdf) => {
    const response = await fetch(customFont);
    const buffer = await response.arrayBuffer();

    const base64 = btoa(
      new Uint8Array(buffer).reduce(
        (data, byte) => data + String.fromCharCode(byte),
        "",
      ),
    );

    pdf.addFileToVFS("CustomFont.ttf", base64);
    pdf.addFont("CustomFont.ttf", "CustomFont", "normal");
  };

  const downloadPDF = async () => {
    try {
      setDownloading("pdf");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      await loadCustomFont(pdf);

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;

      // Company Header
      const addHeader = async () => {
        pdf.setFont("CustomFont", "normal");
        pdf.setFontSize(24);
        pdf.setFont("CustomFont");
        pdf.text("JYOTI ADVERTISERS", margin, 18);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);
        pdf.text(
          "Sukheja Tower, Wright Town, Jabalpur, 482001 (M. P.)",
          margin,
          24,
        );

        pdf.text(
          "Mob: 9111100590 | Website: www.jyotiadvertiser.com",
          margin,
          29,
        );

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(11);
        pdf.text(`Work Order: ${orderNumber}`, pageWidth - margin, 17, {
          align: "right",
        });

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);
        pdf.text(
          `Date: ${formatDate(workOrder.fwo_date)}`,
          pageWidth - margin,
          23,
          { align: "right" },
        );

        pdf.text(
          `Status: ${workOrder.fwo_status?.toUpperCase() || "-"}`,
          pageWidth - margin,
          29,
          { align: "right" },
        );

        pdf.setLineWidth(0.5);
        pdf.line(margin, 34, pageWidth - margin, 34);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.text(`Printer: ${printer?.printer_name || "-"}`, margin, 41);
        pdf.text(`GSTIN: ${printer?.pm_gst_number || "-"}`, margin, 47);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);
        pdf.text(`Address: ${printer?.pm_address || "-"}`, margin, 53, {
          maxWidth: pageWidth - margin * 2,
        });
      };

      let tableRowsCounter = 1;

      // Prepare work item rows
      const tableRows = workItems.flatMap((item) => {
        const mediaItems = getMediaItems(item);
        const rows = mediaItems.length ? mediaItems : [item];

        return rows.map((media) => {
          const area =
            Number(
              media.woim_area ??
                media.woi_area ??
                media.area ??
                (rows.length === 1 ? getArea(item) : 0),
            ) || 0;

          const rate =
            Number(media.pmm_price ?? media.price ?? media.rate) || 0;

          const amount = rows.length > 1 ? area * rate : getAmount(item);

          return [
            String(tableRowsCounter++),
            formatDate(item?.woi_work_allot_date),
            [
              media.pmm_media ||
                media.mm_media ||
                item.woi_media ||
                item.woi_creative ||
                "-",
              media.woim_creative || media.creative
                ? `Creative: ${media.woim_creative || media.creative}`
                : "",
              `JC: ${item.woi_jc_number || item.jc_number || item.woi_id || "-"}`,
            ]
              .filter(Boolean)
              .join("\n"),
            `${media.woim_size_width ?? media.woi_size_width ?? item.woi_size_width ?? "-"} x ${
              media.woim_size_height ??
              media.woi_size_height ??
              item.woi_size_height ??
              "-"
            } ${media.woim_unit || media.woi_unit || item.woi_unit || "Feet"}`,
            String(
              media.woim_quantity ??
                media.woi_quantity ??
                item.woi_quantity ??
                "-",
            ),
            `${area.toFixed(2)} Sq.Ft`,
            `Rs. ${formatAmount(rate)}`,
            `Rs. ${formatAmount(amount)}`,
          ];
        });
      });

      // Draw first page header
      // addHeader();

      autoTable(pdf, {
        startY: 59,

        head: [
          [
            "Sr.",
            "Date",
            "Media / Creative / JC",
            "Size",
            "Qty",
            "Area",
            "Rate / Sq.Ft",
            "Amount (Rs.)",
          ],
        ],

        body: tableRows,
        theme: "grid",
        margin: {
          top: 59,
          left: margin,
          right: margin,
          bottom: 15,
        },

        styles: {
          font: "helvetica",
          fontSize: 8,
          cellPadding: 3,
          overflow: "linebreak",
          valign: "middle",
          lineColor: [180, 180, 180],
          lineWidth: 0.2,
        },

        headStyles: {
          fillColor: [235, 235, 235],
          textColor: [0, 0, 0],
          fontStyle: "bold",
          halign: "center",
        },

        columnStyles: {
          0: { cellWidth: 10, halign: "center" },
          1: { cellWidth: 22 },
          2: { cellWidth: 43 },
          3: { cellWidth: 25 },
          4: { cellWidth: 12, halign: "center" },
          5: { cellWidth: 25 },
          6: { cellWidth: 25, halign: "right" },
          7: { cellWidth: 30, halign: "right" },
        },

        showHead: "everyPage",

        // IMPORTANT: Draw header BEFORE table content
        willDrawPage: () => {
          addHeader();
        },
      });

      // Summary on the last page
      let finalY = pdf.lastAutoTable.finalY + 10;

      // If summary doesn't fit, create another page
      if (finalY + 45 > pageHeight - 15) {
        pdf.addPage();
        addHeader();
        finalY = 65;
      }

      const summaryX = pageWidth - margin - 85;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.text("Subtotal:", summaryX, finalY);
      pdf.text(`Rs. ${formatAmount(subtotal)}`, pageWidth - margin, finalY, {
        align: "right",
      });

      finalY += 9;

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(12);
      pdf.text("Grand Total:", summaryX, finalY);
      pdf.text(`Rs. ${formatAmount(grandTotal)}`, pageWidth - margin, finalY, {
        align: "right",
      });

      finalY += 12;

      if (workOrder.fwo_remarks) {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);

        const remarksLines = pdf.splitTextToSize(
          `Remarks: ${workOrder.fwo_remarks}`,
          pageWidth - 120,
        );

        pdf.text(remarksLines, margin, finalY);
        finalY += remarksLines.length * 5 + 15;
      }

      // Terms & Conditions
      finalY += 5;

      // Top Border
      pdf.setDrawColor(180, 180, 180);
      pdf.setLineWidth(0.3);
      pdf.line(margin, finalY, pageWidth - margin, finalY);

      finalY += 6;

      const terms = [
        "Any expense additionally to the above will not be entertained unless it is approved.",
        "The cost indicated is for satisfactory supply / Excution any deviation default of supply / supply on time / services, amount will be subject to deduction on prorate basis.",
        "Please enclose copy of W.O. along with the bill and specify work.",
        "Payment shall be processed as per the mutually agreed terms.",
        "GST extra as per actual.",
        "All disputes are subject to Jabalpur Jurisdiction.",
      ];

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.text("Terms & Conditions:", margin, finalY);

      finalY += 6;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      terms.forEach((term, index) => {
        const lines = pdf.splitTextToSize(
          `${index + 1}. ${term}`,
          pageWidth - margin * 2,
        );

        if (finalY + lines.length * 4 > pageHeight - 25) {
          pdf.addPage();
          addHeader();
          finalY = 65;
        }

        pdf.text(lines, margin, finalY);
        finalY += lines.length * 4 + 1;
      });

      finalY += 8;

      // Authorized Signature
      pdf.line(pageWidth - 65, finalY + 10, pageWidth - margin, finalY + 10);
      pdf.setFontSize(9);
      pdf.text("Authorized Signature", pageWidth - 42.5, finalY + 16, {
        align: "center",
      });

      // Footer on all pages
      const totalPages = pdf.internal.getNumberOfPages();

      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(130);
        pdf.text(
          `Generated by Jyoti Advertisers CRM | Page ${i} of ${totalPages}`,
          pageWidth / 2,
          pageHeight - 5,
          { align: "center" },
        );
      }

      pdf.save(`Work-Order-${orderNumber}.pdf`);
    } catch (error) {
      alert(`Unable to download PDF: ${error.message}`);
    } finally {
      setDownloading("");
    }
  };

  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className="flex max-h-[95vh] w-full max-w-7xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-2">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Work Order Preview
            </h2>
            <p className="text-sm text-gray-500">
              Preview and download the work order.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Preview */}
        <div className="flex-1 overflow-auto bg-gray-100 p-4 sm:p-2">
          <div
            ref={previewRef}
            className="mx-auto w-full max-w-198.5 bg-white px-2 py-2 text-gray-800 sm:px-6 sm:py-4"
            style={{
              fontFamily: "Arial, sans-serif",
              minHeight: "600px",
            }}
          >
            {/* Company Header */}
            <div className="border-b-2 border-gray-800 pb-2">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="font-custom text-3xl font-bold">
                    JYOTI ADVERTISERS
                  </h1>
                  <p className="mt-1 text-[12px] leading-3.75">
                    Sukheja Tower, Wright Town, Jabalpur, 482001 (M. P.),
                    <br />
                    <span className="font-semibold">Mob:</span> 9111100590,{" "}
                    <span className="font-semibold">Website:</span>{" "}
                    www.jyotiadvertiser.com
                  </p>
                </div>

                <div className="text-right text-sm">
                  <p className="font-semibold">Work Order: {orderNumber}</p>
                  <p className="mt-1">Date: {formatDate(workOrder.fwo_date)}</p>
                  <p className="mt-1">
                    Status:{" "}
                    <span className="font-bold">
                      {workOrder.fwo_status?.toUpperCase() || "-"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Printer Details */}
            <div className="my-2 rounded-lg border border-gray-200 bg-white p-3">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {/* Name */}
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-gray-500">
                    Printer Name
                  </p>
                  <p className="wrap-break-words text-[11px] font-medium text-gray-800">
                    {printer?.printer_name?.toUpperCase() || "-"}
                  </p>
                </div>

                {/* GSTIN */}
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-gray-500">
                    GSTIN
                  </p>
                  <p className="break-all text-[11px] text-gray-800">
                    {printer?.pm_gst_number?.toUpperCase() || "-"}
                  </p>
                </div>

                {/* Address */}
                <div className="col-span-2 min-w-0">
                  <p className="text-[10px] font-semibold text-gray-500">
                    Address
                  </p>
                  <p className="wrap-break-words text-[11px] leading-4 text-gray-700">
                    {printer?.pm_address?.toUpperCase() || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* Work Items */}
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide">
              Work Order Items
            </h3>

            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 p-2">Sr. No.</th>
                  <th className="border border-gray-300 p-2">Date</th>
                  <th className="border border-gray-300 p-2">Media</th>
                  <th className="border border-gray-300 p-2">Size</th>
                  <th className="border border-gray-300 p-2">Qty</th>
                  <th className="border border-gray-300 p-2">Area</th>
                  <th className="border border-gray-300 p-2">
                    Rate <br />
                    (per sq.ft)
                  </th>
                  <th className="border border-gray-300 p-2 text-right">
                    Amount (₹)
                  </th>
                </tr>
              </thead>

              <tbody>
                {workItems.length > 0 ? (
                  workItems
                    .flatMap((item, index) => {
                      const mediaItems = getMediaItems(item);
                      const rows = mediaItems.length ? mediaItems : [item];

                      return rows.map((media) => {
                        const area =
                          Number(
                            media.woim_area ??
                              media.woi_area ??
                              media.area ??
                              (rows.length === 1 ? getArea(item) : 0),
                          ) || 0;

                        const rate =
                          Number(
                            media.pmm_price ?? media.price ?? media.rate,
                          ) || 0;

                        const amount =
                          rows.length > 1 ? area * rate : getAmount(item);

                        const imagePath =
                          media.woim_creative_image ||
                          media.creative_image ||
                          media.image_url;

                        return {
                          item,
                          media,
                          area,
                          rate,
                          amount,
                          imagePath,
                          parentIndex: index,
                        };
                      });
                    })
                    .map((row, index) => {
                      const { item, media, area, rate, amount } = row;

                      return (
                        <tr key={`${item.woi_id ?? row.parentIndex}-${index}`}>
                          {/* Serial Number */}
                          <td className="border border-gray-300 p-2">
                            <p className="font-semibold">{index + 1}</p>
                          </td>
                          <td className="border border-gray-300 p-2">
                            <p className="font-semibold">
                              {formatDate(item?.woi_work_allot_date)}
                            </p>
                          </td>
                          {/* Media / Creative / JC Number */}
                          <td className="border border-gray-300 p-2">
                            <p>
                              {media.pmm_media ||
                                media.mm_media ||
                                item.woi_media ||
                                item.woi_creative ||
                                "-"}
                            </p>
                            {(media.woim_creative || media.creative) && (
                              <span className="mt-1 text-gray-500">
                                Creative:{" "}
                                {media.woim_creative || media.creative}
                              </span>
                            )}
                            ,{" "}
                            <span className="font-semibold">
                              {item.woi_jc_number ||
                                item.jc_number ||
                                item.woi_id ||
                                "-"}
                            </span>
                          </td>

                          {/* Size */}
                          <td className="border border-gray-300 p-2">
                            {media.woim_size_width ??
                              media.woi_size_width ??
                              item.woi_size_width ??
                              "-"}{" "}
                            ×{" "}
                            {media.woim_size_height ??
                              media.woi_size_height ??
                              item.woi_size_height ??
                              "-"}{" "}
                            {media.woim_unit ||
                              media.woi_unit ||
                              item.woi_unit ||
                              "Feet"}
                          </td>

                          {/* Quantity */}
                          <td className="border border-gray-300 p-2">
                            {media.woim_quantity ??
                              media.woi_quantity ??
                              item.woi_quantity ??
                              "-"}
                          </td>

                          {/* Area & Rate */}
                          <td className="border border-gray-300 p-2">
                            {area.toFixed(2)} Sq.Ft
                          </td>

                          {/* Amount */}
                          <td className="border border-gray-300 p-2 text-right">
                            ₹{rate}/Sq.Ft
                          </td>

                          {/* Amount */}
                          <td className="border border-gray-300 p-2 text-right">
                            {formatAmount(amount)}
                          </td>
                        </tr>
                      );
                    })
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="border border-gray-300 p-6 text-center text-gray-500"
                    >
                      No work item details found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Amount Summary */}
            <div className="mt-6 flex justify-end">
              <div className="w-full max-w-xs space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-600">Subtotal</span>
                  <span>₹{formatAmount(subtotal)}</span>
                </div>
                <div className="flex justify-between gap-4 border-t-2 border-gray-800 pt-3 text-base font-bold">
                  <span>Grand Total</span>
                  <span>₹{formatAmount(grandTotal)}</span>
                </div>
              </div>
            </div>
            <div className="">
              {/* Terms & Conditions, Remarks & Signature */}
              <div className="mt-4 border-t border-gray-300 pt-3">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide">
                  Terms & Conditions
                </h3>
                <ol className="list-decimal space-y-1 pl-5 text-[10px] leading-4 text-gray-600">
                  <li>
                    Any expense additionally to the above will not be
                    entertained unless it is approved.
                  </li>
                  <li>
                    The cost indicated is for satisfactory supply / Excution any
                    deviation default of supply / supply on time / services,
                    amount will be subject to deduction on prorate basis.
                  </li>
                  {/* <li>
                    Payment should be done after 60 days of complition / supply
                    / installation of job.
                  </li> */}
                  <li>
                    Please enclose copy of W.O. along with the bill and specify
                    work.
                  </li>

                  <li>
                    Payment shall be processed as per the mutually agreed terms.
                  </li>
                  <li>GST extra as per actual.</li>
                  <li>All disputes are subject to Jabalpur Jurisdiction.</li>
                </ol>

                {workOrder.fwo_remarks && (
                  <div className="mt-3">
                    <p className="whitespace-pre-wrap text-xs text-gray-600">
                      <span className="font-semibold">Remarks:</span>{" "}
                      {workOrder.fwo_remarks}
                    </p>
                  </div>
                )}

                <div className="mt-10 flex justify-end">
                  <div className="w-48 border-t border-gray-400 pt-2 text-center text-xs">
                    Authorized Signature
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-8 text-center text-[10px] text-gray-400">
              Generated by Jyoti Advertisers CRM
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap justify-end gap-3 border-t bg-white px-5 py-4">
          <button
            type="button"
            onClick={downloadImage}
            disabled={Boolean(downloading)}
            className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <FiImage />
            {downloading === "image" ? "Generating Image..." : "Download Image"}
          </button>

          <button
            type="button"
            onClick={downloadPDF}
            disabled={Boolean(downloading)}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm text-white hover:bg-red-700 disabled:opacity-50"
          >
            <FiFileText />
            <FiDownload />
            {downloading === "pdf" ? "Generating PDF..." : "Download PDF"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PreviewFinalWorkOrderModel;
