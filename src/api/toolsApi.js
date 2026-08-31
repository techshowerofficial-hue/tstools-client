import API_BASE_URL from "./api";

export const toolsApi = {
  wordToPdf:
    `${API_BASE_URL}/api/tools/word-to-pdf`,

  powerpointToPdf:
    `${API_BASE_URL}/api/tools/powerpoint-to-pdf`,

  pdfToWord:
    `${API_BASE_URL}/api/tools/pdf-to-word`,

  pdfToPpt:
    `${API_BASE_URL}/api/tools/pdf-to-ppt`,


  download: (filename) =>
    `${API_BASE_URL}/api/tools/download/${encodeURIComponent(filename)}`,
};