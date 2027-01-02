Local copies of libraries that used to load from cdnjs / jsdelivr (09.11.2026).
Why: filtered "kosher" browsers (whitelist filters) often open only the site itself,
so a tool that needs a CDN would silently break. Files are unmodified; SHA-512 matches the old SRI.
- hebcal-bundle/hebcal-core-6.14.7.min.js  @hebcal/core 6.14.7 GPL-2.0-or-later https://github.com/hebcal/hebcal-es6
- html-to-image/html-to-image-1.11.11.js   MIT https://github.com/bubkoo/html-to-image
- sortablejs/Sortable-1.15.2.min.js        MIT https://github.com/SortableJS/Sortable
- jspdf/jspdf-2.5.1.umd.min.js             MIT https://github.com/parallax/jsPDF
- qrcodejs/qrcode-1.0.0.min.js             MIT https://github.com/davidshimjs/qrcodejs
- xlsx/xlsx-0.18.5.full.min.js             Apache-2.0 https://github.com/SheetJS/sheetjs
- sqljs/sql-wasm-1.10.3.js + .wasm         MIT https://github.com/sql-js/sql.js (SQLite in WebAssembly, for /kelim/tichnut/sql/)
- onnxruntime-web/ (ort.wasm.min.js + ort-wasm-simd-threaded.mjs/.wasm) onnxruntime-web 1.31.1 MIT https://github.com/microsoft/onnxruntime (for /kelim/tochen/chaye/)
- depth-anything/depth-anything-v2-small-q8.onnx  Depth Anything V2 Small, Apache-2.0, https://huggingface.co/onnx-community/depth-anything-v2-small (model_quantized.onnx)
- onnxruntime-web/ort.wasm.min.mjs        same onnxruntime-web 1.31.1 (MIT), ES-module build, used by assets/studio-bg-worker.js (background removal in /kelim/tochen/studio/, 10.11.2026)
- isnet/isnet-general-use-q8.onnx          ISNet general-use (DIS, https://github.com/xuebinqin/DIS) Apache-2.0; from the rembg release, dynamically quantized to uint8 with onnxruntime.quantization (178MB -> 46MB). Not cached by sw.js; studio-bg-worker.js keeps it in Cache Storage.
- acorn/acorn.js                         acorn 8.14.0 MIT https://github.com/acornjs/acorn (JavaScript parser, for /kelim/tichnut/tzaad/ step-by-step runner, 10.11.2026)
- docx-preview/docx-preview-0.4.1.min.js  docx-preview 0.4.1 Apache-2.0 https://github.com/VolodymyrBaydalka/docxjs (renders .docx in the browser, for /kelim/machshev/word-pdf/, 24.11.2026)
- jszip/jszip-3.10.1.min.js               JSZip 3.10.1, used under the MIT option of its MIT-or-GPLv3 dual license https://github.com/Stuk/jszip (required by docx-preview, 24.11.2026)
- mediapipe/ (vision_bundle.mjs + wasm/vision_wasm_internal.js/.wasm)  @mediapipe/tasks-vision 1.2.3 Apache-2.0 https://github.com/google-ai-edge/mediapipe ; face_landmarker.task (Face Landmarker, Apache-2.0) and selfie_segmenter.tflite (Selfie Segmenter, Apache-2.0) from storage.googleapis.com/mediapipe-models. For /kelim/machshev/pasport/ face detection + white background, all in the browser (24.11.2026). Not cached by sw.js.
- speaker/eres2net-sv-16k.onnx           ERes2Net speaker-verification model (3D-Speaker, https://github.com/modelscope/3D-Speaker) Apache-2.0, 16 kHz, 26MB; used by assets/tamlul-dovrim.js (speaker separation in /kelim/tamlul/, in the browser, 28.11.2026). Not cached by sw.js; the worker keeps it in Cache Storage.
- tesseract/ (tesseract.min.js + worker.min.js; core/tesseract-core-*lstm.wasm.js; lang/heb+eng.traineddata.gz best_int)  tesseract.js 7.0.0 + tesseract.js-core 7.0.0 Apache-2.0 https://github.com/naptha/tesseract.js ; traineddata from tessdata_best (Apache-2.0). For /kelim/machshev/ocr/ (image to text, in the browser, 03.12.2026). Not cached by sw.js.
- libheif/ (libheif.js + libheif.wasm)    libheif-js 1.23.5 LGPL-3.0 https://github.com/catdad-experiments/libheif-js (libheif, https://github.com/strukturag/libheif). For /kelim/machshev/heic/ (HEIC to JPG, 03.12.2026). Not cached by sw.js.
- mediabunny/mediabunny.min.mjs           mediabunny 1.66.5 MPL-2.0 https://github.com/Vanilagy/mediabunny (unmodified; video trimming in the browser, for /kelim/machshev/chituch-video/, 03.12.2026)
- mediapipe/blaze_face_short_range.tflite BlazeFace short-range face detector, Apache-2.0, from storage.googleapis.com/mediapipe-models. For /kelim/machshev/tishtush/ (face blur, 03.12.2026).
- zxing/ (zxing-reader-3.1.8.js + zxing_reader.wasm)  zxing-wasm 3.1.8 MIT https://github.com/Sec-ant/zxing-wasm (ZXing-C++ in WebAssembly, reader only). For /kelim/machshev/sorek-qr/ (QR and barcode scanner, in the browser, 03.12.2026). Not cached by sw.js.
- cf-speedtest/speedtest-1.17.0.mjs        @cloudflare/speedtest 1.17.0 MIT https://github.com/cloudflare/speedtest (unmodified ES module). For /kelim/machshev/mehirut-internet/; measures against speed.cloudflare.com, results are not logged (logAimApiUrl: null) (03.12.2026).
  tesseract/worker.min.js has ONE local fix (27.12.2026): in 'initialize', a language given as {code,data} was joined by t.data instead of t.code. Keep it when upgrading (and bump ?v= in assets/ocr-engine.js).
  tesseract/lang/*.traineddata.js = base64 copy of the .gz, used by assets/ocr-engine.js when the .gz download is blocked.
