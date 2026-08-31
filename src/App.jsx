import { BrowserRouter, Routes, Route } from "react-router-dom";

import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Tools from "./pages/Tools";
import NotFound from "./pages/NotFound";

import ImageToPDF from "./tools/image/ImageToPDF/ImageToPDF";
import ImageCompressor from "./tools/image/ImageCompressor/ImageCompressor";
import ImageResizer from "./tools/image/ImageResizer/ImageResizer";

import PDFMerger from "./tools/pdf/PDFMerger/PDFMerger";
import PDFCompressor from "./tools/pdf/PDFCompressor/PDFCompressor";
import PDFSplitter from "./tools/pdf/PDFSplitter/PDFSplitter";
import PDFToPPT from "./tools/pdf/PDFToPPT/PDFToPPT";

import TextToPDF from "./tools/text/TextToPDF/TextToPDF";


import WordToPDF from "./tools/office/WordToPDF/WordToPDF";
import PDFToWord from "./tools/office/PDFToWord/PDFToWord";
import PowerPointToPdf from "./tools/office/PowerPointToPdf/PowerPointToPdf";
import BackendTest from "./BackendTest";
import Footer from "./components/Footer/Footer";

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tools" element={<Tools />} />

        {/* Image Tools */}
        <Route
          path="/tools/image-to-pdf"
          element={<ImageToPDF />}
        />

        <Route
          path="/tools/image-compressor"
          element={<ImageCompressor />}
        />

        <Route
          path="/tools/image-resizer"
          element={<ImageResizer />}
        />

        {/* PDF Tools */}
        <Route
          path="/tools/pdf-merger"
          element={<PDFMerger />}
        />

        <Route
          path="/tools/pdf-compressor"
          element={<PDFCompressor />}
        />

        {/* Text Tools */}
        <Route
          path="/tools/text-to-pdf"
          element={<TextToPDF />}
        />
<Route
  path="/tools/pdf-splitter"
  element={<PDFSplitter />}
/>
<Route
  path="/tools/pdf-to-ppt"
  element={<PDFToPPT />}
/>
<Route
  path="/tools/word-to-pdf"
  element={<WordToPDF />}
/>

<Route
  path="/tools/pdf-to-word"
  element={<PDFToWord />}
/>
<Route
  path="/tools/powerpoint-to-pdf"
  element={<PowerPointToPdf />}
/>
<Route
  path="/backend-test"
  element={<BackendTest />}
/>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;