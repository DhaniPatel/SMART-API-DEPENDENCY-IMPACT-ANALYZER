
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const getFileName = (report, extension) => {
  const name = report?.repository?.fileName || "repository-report";

  return `${name
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-z0-9-_]/gi, "_")}-report.${extension}`;
};

const getReportData = (report) => {
  if (!report) {
    throw new Error("No report data available to export.");
  }

  return {
    repository: report.repository || {},
    scanSummary: report.scanSummary || {},
    graphStatistics: report.graphStatistics || {},
    apiEndpoints: report.apiEndpoints || [],
    impactAnalysis: report.impactAnalysis || null,
    riskAnalysis: report.riskAnalysis || null,
    recommendations: report.recommendations || [],
  };
};

// PDF EXPORT
export const exportPDF = (report) => {
  const data = getReportData(report);
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Repository Analysis Report", 14, 18);

  doc.setFontSize(11);
  doc.text(
    `Repository: ${data.repository.fileName || "N/A"}`,
    14,
    28
  );
  doc.text(
    `Upload Type: ${data.repository.uploadType || "N/A"}`,
    14,
    35
  );
  doc.text(
    `Scan Status: ${data.repository.scanStatus || "N/A"}`,
    14,
    42
  );

  let y = 52;

  const addSection = (title, headers, rows) => {
    if (y > 245) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(13);
    doc.text(title, 14, y);
    y += 5;

    autoTable(doc, {
      startY: y,
      head: [headers],
      body: rows.length ? rows : [["No data available"]],
      margin: { left: 14, right: 14 },
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [45, 55, 72] },
    });

    y = doc.lastAutoTable.finalY + 12;
  };

  addSection(
    "Scan Summary",
    ["Metric", "Value"],
    Object.entries(data.scanSummary).map(([key, value]) => [
      key,
      String(value ?? "N/A"),
    ])
  );

  addSection(
    "Graph Statistics",
    ["Metric", "Value"],
    Object.entries(data.graphStatistics).map(([key, value]) => [
      key,
      String(value ?? "N/A"),
    ])
  );

  addSection(
    "Discovered API Endpoints",
    ["Method", "Path", "Handler"],
    data.apiEndpoints.map((endpoint) => [
      endpoint.method || "N/A",
      endpoint.path || endpoint.route || "N/A",
      endpoint.handler || endpoint.handlerName || "N/A",
    ])
  );

  if (data.impactAnalysis) {
    addSection(
      "Impact Analysis",
      ["Metric", "Value"],
      [
        ["Target", data.impactAnalysis.target || "N/A"],
        ["Total Affected", data.impactAnalysis.totalAffected ?? 0],
        ["Directly Affected", data.impactAnalysis.directAffectedCount ?? 0],
        ["Indirectly Affected", data.impactAnalysis.indirectAffectedCount ?? 0],
      ]
    );

    addSection(
      "Affected Files",
      ["File"],
      (data.impactAnalysis.affectedFiles || []).map((file) => [file])
    );
  }

  if (data.riskAnalysis) {
    addSection(
      "Risk Analysis",
      ["Metric", "Value"],
      Object.entries(data.riskAnalysis).map(([key, value]) => [
        key,
        String(value ?? "N/A"),
      ])
    );
  }

  addSection(
    "Recommendations",
    ["Recommendation"],
    data.recommendations.map((item) => [
      typeof item === "string"
        ? item
        : item.description || item.message || JSON.stringify(item),
    ])
  );

  doc.save(getFileName(report, "pdf"));
};

// EXCEL EXPORT
export const exportExcel = (report) => {
  const data = getReportData(report);
  const workbook = XLSX.utils.book_new();

  const addSheet = (name, rows) => {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(workbook, worksheet, name);
  };

  addSheet("Overview", [
    { Metric: "Repository", Value: data.repository.fileName || "N/A" },
    { Metric: "Upload Type", Value: data.repository.uploadType || "N/A" },
    { Metric: "Status", Value: data.repository.status || "N/A" },
    { Metric: "Scan Status", Value: data.repository.scanStatus || "N/A" },
    ...Object.entries(data.scanSummary).map(([key, value]) => ({
      Metric: key,
      Value: value,
    })),
    ...Object.entries(data.graphStatistics).map(([key, value]) => ({
      Metric: key,
      Value: value,
    })),
  ]);

  addSheet(
    "API Endpoints",
    data.apiEndpoints.map((endpoint) => ({
      Method: endpoint.method || "N/A",
      Path: endpoint.path || endpoint.route || "N/A",
      Handler: endpoint.handler || endpoint.handlerName || "N/A",
    }))
  );

  addSheet(
    "Affected Files",
    (data.impactAnalysis?.affectedFiles || []).map((file) => ({
      File: file,
    }))
  );

  addSheet(
    "Recommendations",
    data.recommendations.map((item) => ({
      Recommendation:
        typeof item === "string"
          ? item
          : item.description || item.message || JSON.stringify(item),
    }))
  );

  if (data.riskAnalysis) {
    addSheet(
      "Risk Analysis",
      Object.entries(data.riskAnalysis).map(([key, value]) => ({
        Metric: key,
        Value: value,
      }))
    );
  }

  XLSX.writeFile(workbook, getFileName(report, "xlsx"));
};

// CSV EXPORT
export const exportCSV = (report) => {
  const data = getReportData(report);

  const rows = [
    ["Repository Analysis Report"],
    ["Repository", data.repository.fileName || "N/A"],
    ["Upload Type", data.repository.uploadType || "N/A"],
    ["Scan Status", data.repository.scanStatus || "N/A"],
    [],
    ["Scan Summary"],
    ["Metric", "Value"],
    ...Object.entries(data.scanSummary),
    [],
    ["Graph Statistics"],
    ["Metric", "Value"],
    ...Object.entries(data.graphStatistics),
    [],
    ["API Endpoints"],
    ["Method", "Path", "Handler"],
    ...data.apiEndpoints.map((endpoint) => [
      endpoint.method || "N/A",
      endpoint.path || endpoint.route || "N/A",
      endpoint.handler || endpoint.handlerName || "N/A",
    ]),
    [],
    ["Affected Files"],
    ["File"],
    ...(data.impactAnalysis?.affectedFiles || []).map((file) => [file]),
    [],
    ["Recommendations"],
    ["Recommendation"],
    ...data.recommendations.map((item) => [
      typeof item === "string"
        ? item
        : item.description || item.message || JSON.stringify(item),
    ]),
  ];

  if (data.riskAnalysis) {
    rows.push([], ["Risk Analysis"], ["Metric", "Value"]);
    rows.push(
      ...Object.entries(data.riskAnalysis).map(([key, value]) => [
        key,
        value,
      ])
    );
  }

  const escapeCSV = (value) => {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  };

  const csvContent = rows
    .map((row) => row.map(escapeCSV).join(","))
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = getFileName(report, "csv");
  link.click();

  URL.revokeObjectURL(url);
};

// JSON EXPORT
export const exportJSON = (report) => {
  const data = getReportData(report);

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = getFileName(report, "json");
  link.click();

  URL.revokeObjectURL(url);
};
