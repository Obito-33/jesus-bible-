(() => {
  const $ = id => document.getElementById(id);
  const fileInput = $("pdfFile");
  const stage = $("readerStage");
  const empty = $("emptyState");
  const loading = $("loadingState");
  const loadingText = $("loadingText");
  const errorBox = $("readerError");
  const flipbookEl = $("flipbook");
  const controls = $("readerControls");
  let pageFlip = null;
  let pdfDocument = null;
  let renderTasks = new Map();
  let renderScale = 1.35;

  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  function showError(message) {
    loading.hidden = true;
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function updateControls() {
    if (!pageFlip) return;
    const current = pageFlip.getCurrentPageIndex();
    const total = pageFlip.getPageCount();
    $("currentPage").textContent = Math.min(current + 1, total);
    $("totalPages").textContent = total;
    $("firstPage").disabled = current <= 0;
    $("prevPage").disabled = current <= 0;
    $("nextPage").disabled = current >= total - 1;
    $("lastPage").disabled = current >= total - 1;
  }

  async function renderPage(pageNumber, canvas) {
    if (!pdfDocument || canvas.dataset.rendered === "true" || renderTasks.has(pageNumber)) return;
    try {
      const page = await pdfDocument.getPage(pageNumber);
      const viewport = page.getViewport({ scale: renderScale });
      const context = canvas.getContext("2d", { alpha: false });
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const task = page.render({ canvasContext: context, viewport, background: "#fffdf5" });
      renderTasks.set(pageNumber, task);
      await task.promise;
      canvas.dataset.rendered = "true";
    } catch (error) {
      if (error?.name !== "RenderingCancelledException") console.warn("Page render issue", pageNumber, error);
    } finally {
      renderTasks.delete(pageNumber);
    }
  }

  function renderNearbyPages() {
    if (!pageFlip || !pdfDocument) return;
    const current = pageFlip.getCurrentPageIndex();
    const targets = [current, current + 1, current - 1, current + 2, current - 2];
    targets.forEach(index => {
      if (index < 0 || index >= pdfDocument.numPages) return;
      const canvas = flipbookEl.querySelector('[data-page="' + (index + 1) + '"] canvas');
      if (canvas) renderPage(index + 1, canvas);
    });
  }

  function cleanupOldCanvases() {
    if (!pageFlip) return;
    const current = pageFlip.getCurrentPageIndex();
    flipbookEl.querySelectorAll(".pdf-page").forEach((node, index) => {
      if (Math.abs(index - current) > 4) {
        const canvas = node.querySelector("canvas");
        if (canvas && canvas.dataset.rendered === "true") {
          const ctx = canvas.getContext("2d");
          ctx && ctx.clearRect(0, 0, canvas.width, canvas.height);
          canvas.width = 0;
          canvas.height = 0;
          delete canvas.dataset.rendered;
        }
      }
    });
  }

  async function openPdf(file) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      showError("PDF file மட்டும் தேர்வு செய்யுங்கள்.");
      return;
    }
    if (file.size > 250 * 1024 * 1024) {
      showError("இந்த Reader-ல் 250 MB வரை PDF தேர்வு செய்யலாம். சிறிய PDF அல்லது book-part PDF பயன்படுத்துங்கள்.");
      return;
    }
    if (!window.pdfjsLib || !window.St) {
      showError("Book Reader libraries load ஆகவில்லை. Internet connection சரிபார்த்து page-ஐ refresh செய்யுங்கள்.");
      return;
    }

    if (pageFlip) {
      pageFlip.destroy();
      pageFlip = null;
    }
    flipbookEl.innerHTML = "";
    flipbookEl.classList.remove("ready");
    controls.hidden = true;
    $("turnHint").hidden = true;
    errorBox.hidden = true;
    empty.hidden = true;
    loading.hidden = false;
    loadingText.textContent = "PDF-ஐ திறக்கிறோம்…";
    $("fileName").textContent = file.name;

    try {
      const data = await file.arrayBuffer();
      pdfDocument = await pdfjsLib.getDocument({ data }).promise;
      const firstPage = await pdfDocument.getPage(1);
      const initialViewport = firstPage.getViewport({ scale: 1 });
      const aspect = initialViewport.width / initialViewport.height;
      const mobile = window.matchMedia("(max-width: 700px)").matches;
      const pageWidth = mobile ? Math.min(340, Math.floor((stage.clientWidth - 30) / 1.08)) : Math.min(440, Math.floor((stage.clientWidth - 100) / 2));
      const pageHeight = Math.round(pageWidth / aspect);
      renderScale = Math.min(2, Math.max(1.1, 1500 / Math.max(initialViewport.width, initialViewport.height)));

      loadingText.textContent = pdfDocument.numPages + " pages கொண்ட புத்தகத்தை அமைக்கிறோம்…";
      const fragment = document.createDocumentFragment();
      for (let pageNo = 1; pageNo <= pdfDocument.numPages; pageNo++) {
        const page = document.createElement("div");
        page.className = "page pdf-page";
        page.dataset.page = String(pageNo);
        const canvas = document.createElement("canvas");
        canvas.setAttribute("aria-label", "PDF page " + pageNo);
        page.appendChild(canvas);
        fragment.appendChild(page);
      }
      flipbookEl.appendChild(fragment);
      flipbookEl.style.width = (pageWidth * 2) + "px";
      flipbookEl.style.height = pageHeight + "px";
      flipbookEl.classList.add("ready");

      pageFlip = new St.PageFlip(flipbookEl, {
        width: pageWidth,
        height: pageHeight,
        size: "fixed",
        minWidth: 240,
        maxWidth: pageWidth,
        minHeight: 300,
        maxHeight: pageHeight,
        showCover: true,
        usePortrait: true,
        mobileScrollSupport: false,
        maxShadowOpacity: 0.42,
        flippingTime: 850,
        drawShadow: true,
        useMouseEvents: true,
        startPage: 0,
        autoSize: false
      });
      pageFlip.loadFromHTML(flipbookEl.querySelectorAll(".pdf-page"));
      pageFlip.on("flip", () => {
        updateControls();
        renderNearbyPages();
        cleanupOldCanvases();
      });
      loading.hidden = true;
      controls.hidden = false;
      $("turnHint").hidden = false;
      updateControls();
      renderNearbyPages();
      // Render first spread eagerly so the book opens with visible pages.
      await Promise.all([renderPage(1, flipbookEl.querySelector('[data-page="1"] canvas')), pdfDocument.numPages > 1 ? renderPage(2, flipbookEl.querySelector('[data-page="2"] canvas')) : Promise.resolve()]);
    } catch (error) {
      console.error(error);
      showError("இந்த PDF-ஐ திறக்க முடியவில்லை. வேறு PDF முயற்சி செய்யுங்கள். (" + (error?.message || "Unknown error") + ")");
      empty.hidden = false;
      flipbookEl.classList.remove("ready");
    }
  }

  fileInput.addEventListener("change", event => openPdf(event.target.files?.[0]));
  $("firstPage").addEventListener("click", () => pageFlip?.turnToPage(0));
  $("prevPage").addEventListener("click", () => pageFlip?.flipPrev());
  $("nextPage").addEventListener("click", () => pageFlip?.flipNext());
  $("lastPage").addEventListener("click", () => pageFlip?.turnToPage(pageFlip.getPageCount() - 1));

  window.addEventListener("keydown", event => {
    if (!pageFlip || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight") pageFlip.flipNext();
    if (event.key === "ArrowLeft") pageFlip.flipPrev();
  });

  window.addEventListener("beforeunload", () => {
    if (pageFlip) pageFlip.destroy();
    renderTasks.forEach(task => task.cancel());
  });
})();