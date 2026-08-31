import { useState } from "react";
import "./DownloadFile.css";

function DownloadFile({
  downloadUrl,
  defaultName,
  extension,
}) {
  const [fileName, setFileName] = useState(
    defaultName || "TSTools-File"
  );

  const [downloading, setDownloading] =
    useState(false);

  const handleDownload = async () => {
    if (!downloadUrl) return;

    try {
      setDownloading(true);

      let blob;

      /*
        Browser generated Blob URL
        Example:
        blob:http://localhost/xxxxx
      */

      if (downloadUrl.startsWith("blob:")) {

        const response =
          await fetch(downloadUrl);

        if (!response.ok) {
          throw new Error(
            "Download failed"
          );
        }

        blob =
          await response.blob();

      } else {

        /*
          Server file
        */

        const response =
          await fetch(downloadUrl);

        if (!response.ok) {
          throw new Error(
            "Download failed"
          );
        }

        blob =
          await response.blob();
      }


      /*
        Temporary download URL
      */

      const blobUrl =
        URL.createObjectURL(blob);


      const link =
        document.createElement("a");

      link.href = blobUrl;


      /*
        User filename
      */

      let cleanName =
        fileName.trim();


      if (!cleanName) {
        cleanName =
          defaultName ||
          "TSTools-File";
      }


      /*
        Extension automatically add
      */

      if (
        extension &&
        !cleanName
          .toLowerCase()
          .endsWith(
            extension.toLowerCase()
          )
      ) {
        cleanName += extension;
      }


      link.download =
        cleanName;


      document.body.appendChild(
        link
      );

      link.click();

      link.remove();


      URL.revokeObjectURL(
        blobUrl
      );

    } catch (error) {

      console.error(
        "Download error:",
        error
      );

      alert(
        "Unable to download file."
      );

    } finally {

      setDownloading(false);

    }
  };


  return (
    <div className="common-download">

      <input
        type="text"
        value={fileName}
        onChange={(e) =>
          setFileName(e.target.value)
        }
        placeholder="Enter file name"
      />

      <button
        onClick={handleDownload}
        disabled={downloading}
        type="button"
      >
        {downloading
          ? "Downloading..."
          : "⬇ Download"}
      </button>

    </div>
  );
}

export default DownloadFile;