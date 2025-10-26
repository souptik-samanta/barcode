import React, { useRef, useState, useEffect } from "react";
import JsBarcode from "jsbarcode";

export default function BarcodeMaker3x5() {
  const svgRef = useRef(null);
  const [value, setValue] = useState("ABC-12345");
  const [format, setFormat] = useState("CODE128");
  const [dpi, setDpi] = useState(300);
  const [includeText, setIncludeText] = useState(true);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [error, setError] = useState("");
  const [address, setAddress] = useState({
    name: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    phone: "",
    landmark: "",
    routingCode: "",
    box: { L: "", B: "", H: "" },
  });

  const widthCm = 5;
  const heightCm = 3;

  useEffect(() => {
    renderBarcode();
  }, [value, format, includeText]);

  function renderBarcode() {
    setError("");
    if (!svgRef.current) return;
    try {
      while (svgRef.current.firstChild) svgRef.current.removeChild(svgRef.current.firstChild);
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svgRef.current.appendChild(svg);
      JsBarcode(svg, value || " ", {
        format: format,
        displayValue: includeText,
        width: 2,
        height: 60,
        margin: 8,
        fontSize: 14,
      });
    } catch (e) {
      console.error(e);
      setError("Unable to render barcode with the current settings.");
    }
  }

  async function exportPNG() {
    setError("");
    if (!svgRef.current) {
      setError("No barcode to export.");
      return;
    }
    const svgEl = svgRef.current.querySelector("svg");
    if (!svgEl) {
      setError("SVG not found.");
      return;
    }
    const pxPerCm = dpi / 2.54;
    const w = Math.round(widthCm * pxPerCm);
    const h = Math.round(heightCm * pxPerCm);
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      const imgLoad = new Promise((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = (e) => reject(e);
      });
      img.src = url;
      await imgLoad;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const pad = Math.round(Math.min(w, h) * 0.04);
      const drawW = w - pad * 2;
      const drawH = h - pad * 2;
      const scale = Math.min(drawW / img.width, drawH / img.height);
      const finalW = Math.round(img.width * scale);
      const finalH = Math.round(img.height * scale);
      const dx = Math.round((w - finalW) / 2);
      const dy = Math.round((h - finalH) / 2);
      ctx.drawImage(img, dx, dy, finalW, finalH);
      const pngBlob = await new Promise((res) => canvas.toBlob(res, "image/png", 1));
      const pngUrl = URL.createObjectURL(pngBlob);
      setDownloadUrl(pngUrl);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      setError("Export failed. Try reducing DPI or changing the barcode format.");
      URL.revokeObjectURL(url);
    }
  }

  function handleDownload() {
    if (!downloadUrl) return;
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `${value || "barcode"}_${widthCm}x${heightCm}cm.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div className="min-h-screen py-8 px-6 bg-gray-50 flex items-start justify-center">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow p-6">
        <h1 className="text-2xl font-semibold mb-4">3×5 cm Barcode & Shipping Label Maker</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Tracking ID</label>
            <input className="mt-1 block w-full rounded p-2 border" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Enter tracking ID" />
          </div>
          <div>
            <label className="block text-sm font-medium">Barcode Format</label>
            <select className="mt-1 block w-full rounded p-2 border" value={format} onChange={(e) => setFormat(e.target.value)}>
              <option>CODE128</option>
              <option>EAN13</option>
              <option>UPC</option>
              <option>CODE39</option>
              <option>ITF</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Buyer Name</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.name} onChange={(e) => setAddress({ ...address, name: e.target.value })} placeholder="Parimoksha ." />
          </div>
          <div>
            <label className="block text-sm font-medium">Phone Number</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} placeholder="+91 9876543210" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium">Address Line 1</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.addressLine1} onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })} placeholder="D-1463, Panipat Refinery Township" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium">Address Line 2</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.addressLine2} onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })} placeholder="D-1463, Panipat Refinery Township" />
          </div>
          <div>
            <label className="block text-sm font-medium">City</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} placeholder="Panipat" />
          </div>
          <div>
            <label className="block text-sm font-medium">State</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} placeholder="Haryana" />
          </div>
          <div>
            <label className="block text-sm font-medium">Country</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} placeholder="India" />
          </div>
          <div>
            <label className="block text-sm font-medium">Pincode</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} placeholder="132140" />
          </div>
          <div>
            <label className="block text-sm font-medium">Landmark</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.landmark} onChange={(e) => setAddress({ ...address, landmark: e.target.value })} placeholder="Near Main Gate" />
          </div>
          <div>
            <label className="block text-sm font-medium">Routing Code</label>
            <input className="mt-1 block w-full rounded p-2 border" value={address.routingCode} onChange={(e) => setAddress({ ...address, routingCode: e.target.value })} placeholder="RT1234" />
          </div>
          <div className="md:col-span-3 grid grid-cols-3 gap-2">
            <div>
              <label className="block text-sm font-medium">Box Length (cm)</label>
              <input className="mt-1 block w-full rounded p-2 border" value={address.box.L} onChange={(e) => setAddress({ ...address, box: { ...address.box, L: e.target.value } })} />
            </div>
            <div>
              <label className="block text-sm font-medium">Box Breadth (cm)</label>
              <input className="mt-1 block w-full rounded p-2 border" value={address.box.B} onChange={(e) => setAddress({ ...address, box: { ...address.box, B: e.target.value } })} />
            </div>
            <div>
              <label className="block text-sm font-medium">Box Height (cm)</label>
              <input className="mt-1 block w-full rounded p-2 border" value={address.box.H} onChange={(e) => setAddress({ ...address, box: { ...address.box, H: e.target.value } })} />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={renderBarcode} className="px-4 py-2 rounded bg-blue-600 text-white hover:opacity-90">Render Barcode</button>
          <button onClick={async () => await exportPNG()} className="px-4 py-2 rounded border">Export PNG</button>
          {downloadUrl && <button onClick={handleDownload} className="px-4 py-2 rounded bg-green-600 text-white">Download</button>}
          <button onClick={() => window.print()} className="px-4 py-2 rounded border">Print</button>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <div className="mt-8 border-t pt-4">
          <h2 className="font-semibold mb-2">Preview (5×3 cm)</h2>
          <div className="border rounded p-4 inline-block" style={{ width: `${widthCm}cm`, height: `${heightCm}cm` }}>
            <div ref={svgRef} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
