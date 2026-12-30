(() => {
  const cdnRoot = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';
  let activeReader;

  function initPdfReader() {
    if (activeReader) activeReader.destroy();
    const host = document.querySelector('[data-pdf-reader]');
    activeReader = host ? createPdfReader(host) : undefined;
    if (activeReader) void activeReader.load();
  }

  function createPdfReader(host) {
    const pages = host.querySelector('[data-page-container]');
    const message = host.querySelector('[data-reader-message]');
    const pageInput = host.querySelector('[data-page-input]');
    const pageTotal = host.querySelector('[data-page-total]');
    const previousButton = host.querySelector('[data-page-prev]');
    const nextButton = host.querySelector('[data-page-next]');
    const zoomOutButton = host.querySelector('[data-zoom-out]');
    const zoomInButton = host.querySelector('[data-zoom-in]');
    const progressBar = host.querySelector('[data-reading-progress]');
    const progressLabel = host.querySelector('[data-reading-label]');
    const book = host.dataset.bookId;
    const sourceUrl = host.dataset.pdfUrl;
    let loadingTask;
    let pdf;
    let renderObserver;
    let viewedObserver;
    let resizeTimer;
    let saveTimer;
    let saving = false;
    let saveAgain = false;
    let destroyed = false;
    let currentPage = 1;
    let persistedPage = 1;
    let totalPages = 0;
    let zoom = 1;
    let renderGeneration = 0;
    const viewedPages = new Set();
    const renderTasks = new Map();
    const renderRequests = new Map();
    const renderedPages = new Map();
    const pageElements = [];

    function setMessage(text, isError) {
      message.textContent = text;
      message.classList.toggle('is-error', Boolean(isError));
    }

    function updateControls() {
      pageInput.value = String(currentPage);
      pageInput.max = String(totalPages);
      pageTotal.textContent = String(totalPages);
      previousButton.disabled = totalPages < 1 || currentPage <= 1;
      nextButton.disabled = totalPages < 1 || currentPage >= totalPages;
      zoomOutButton.disabled = totalPages < 1 || zoom <= 0.75;
      zoomInButton.disabled = totalPages < 1 || zoom >= 2;
      const percent = totalPages ? Math.round(100 * viewedPages.size / totalPages) : 0;
      progressBar.value = percent;
      progressLabel.textContent = `Viewed ${percent}% (${viewedPages.size} / ${totalPages} pages)`;
    }

    function scheduleSave() {
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => { void saveProgress(); }, 650);
    }

    async function saveProgress() {
      if (destroyed || !viewedPages.size) return;
      if (saving) {
        saveAgain = true;
        return;
      }
      saving = true;
      const snapshot = {
        book,
        totalPages,
        currentPage,
        viewedPages: Array.from(viewedPages).sort((a, b) => a - b)
      };
      try {
        const result = await window.studyProgress.saveReading(snapshot);
        if (destroyed) return;
        result.viewedPages.forEach(page => viewedPages.add(page));
        persistedPage = result.currentPage;
        updateControls();
        setMessage('Reading progress saved to your profile.', false);
      } catch {
        if (!destroyed) {
          setMessage('Progress could not sync to your profile. It is queued on this browser for a later sync.', true);
        }
      } finally {
        saving = false;
        if (saveAgain && !destroyed) {
          saveAgain = false;
          scheduleSave();
        }
      }
    }

    function markViewed(pageNumber) {
      if (destroyed || pageNumber < 1 || pageNumber > totalPages) return;
      const pageChanged = currentPage !== pageNumber;
      const wasViewed = viewedPages.has(pageNumber);
      currentPage = pageNumber;
      if (!wasViewed) viewedPages.add(pageNumber);
      updateControls();
      if (!wasViewed || (pageChanged && persistedPage !== pageNumber)) scheduleSave();
    }

    function goToPage(pageNumber) {
      const page = Math.max(1, Math.min(totalPages, Math.trunc(pageNumber)));
      const element = pageElements[page - 1];
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        pages.focus({ preventScroll: true });
      }
    }

    async function renderPage(pageNumber) {
      const generation = renderGeneration;
      if (destroyed || renderedPages.get(pageNumber) === generation || renderRequests.get(pageNumber) === generation) return;
      renderRequests.set(pageNumber, generation);
      let renderTask;
      try {
        const page = await pdf.getPage(pageNumber);
        if (destroyed || generation !== renderGeneration) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const availableWidth = Math.max(240, Math.min(1000, pages.clientWidth - 40));
        const scale = availableWidth / baseViewport.width * zoom;
        const viewport = page.getViewport({ scale });
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width * outputScale);
        canvas.height = Math.ceil(viewport.height * outputScale);
        canvas.style.width = `${Math.ceil(viewport.width)}px`;
        canvas.style.height = `${Math.ceil(viewport.height)}px`;
        const element = pageElements[pageNumber - 1];
        element.style.width = `${Math.ceil(viewport.width)}px`;
        element.style.height = `${Math.ceil(viewport.height)}px`;
        element.replaceChildren(canvas);
        const context = canvas.getContext('2d', { alpha: false });
        renderTask = page.render({
          canvasContext: context,
          viewport,
          transform: outputScale === 1 ? null : [outputScale, 0, 0, outputScale, 0, 0]
        });
        renderTasks.set(pageNumber, renderTask);
        await renderTask.promise;
        if (!destroyed && generation === renderGeneration) renderedPages.set(pageNumber, generation);
      } catch (error) {
        if (!destroyed && error?.name !== 'RenderingCancelledException') {
          setMessage(`Unable to render page ${pageNumber}. Open the original PDF to continue.`, true);
        }
      } finally {
        if (renderRequests.get(pageNumber) === generation) renderRequests.delete(pageNumber);
        if (renderTasks.get(pageNumber) === renderTask) renderTasks.delete(pageNumber);
      }
    }

    function clearRenderedPages() {
      renderGeneration += 1;
      renderTasks.forEach(task => task.cancel());
      renderTasks.clear();
      renderRequests.clear();
      renderedPages.clear();
      pageElements.forEach(element => {
        element.replaceChildren();
        element.style.width = '';
        element.style.height = '';
      });
      pageElements.forEach((element, index) => {
        const bounds = element.getBoundingClientRect();
        const containerBounds = pages.getBoundingClientRect();
        if (bounds.bottom >= containerBounds.top && bounds.top <= containerBounds.bottom) {
          void renderPage(index + 1);
        }
      });
    }

    function onResize() {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(clearRenderedPages, 150);
    }

    function bindControls() {
      previousButton.addEventListener('click', () => goToPage(currentPage - 1));
      nextButton.addEventListener('click', () => goToPage(currentPage + 1));
      pageInput.addEventListener('change', () => goToPage(Number(pageInput.value) || 1));
      zoomOutButton.addEventListener('click', () => {
        zoom = Math.max(0.75, Math.round((zoom - 0.25) * 100) / 100);
        updateControls();
        clearRenderedPages();
      });
      zoomInButton.addEventListener('click', () => {
        zoom = Math.min(2, Math.round((zoom + 0.25) * 100) / 100);
        updateControls();
        clearRenderedPages();
      });
    }

    async function load() {
      if (!window.pdfjsLib) {
        setMessage('The PDF reader could not load. Check your connection, then reopen this book.', true);
        return;
      }
      if (!window.studyProgress) {
        setMessage('Reading progress is unavailable. Reopen this book after refreshing the page.', true);
        return;
      }

      bindControls();
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${cdnRoot}/pdf.worker.min.js`;
      const progressPromise = window.studyProgress.loadReading(book)
        .then(value => ({ value }))
        .catch(error => ({ error }));
      loadingTask = window.pdfjsLib.getDocument({
        url: `/api/pdf?url=${encodeURIComponent(sourceUrl)}`,
        cMapUrl: `${cdnRoot}/cmaps/`,
        cMapPacked: true,
        standardFontDataUrl: `${cdnRoot}/standard_fonts/`,
        disableRange: true,
        disableStream: true,
        disableAutoFetch: true
      });

      try {
        pdf = await loadingTask.promise;
        if (destroyed) return;
        totalPages = pdf.numPages;
        if (!Number.isSafeInteger(totalPages) || totalPages < 1 || totalPages > 5000) {
          throw new Error('This PDF has an unsupported page count.');
        }

        pages.replaceChildren();
        const fragment = document.createDocumentFragment();
        for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
          const element = document.createElement('div');
          element.className = 'pdf-page';
          element.dataset.pageNumber = String(pageNumber);
          element.setAttribute('aria-label', `PDF page ${pageNumber}`);
          fragment.append(element);
          pageElements.push(element);
        }
        pages.append(fragment);
        pageInput.disabled = false;
        zoomOutButton.disabled = false;
        zoomInButton.disabled = false;

        const progressState = await progressPromise;
        if (destroyed) return;
        if (progressState.value && progressState.value.totalPages === totalPages) {
          progressState.value.viewedPages.forEach(page => viewedPages.add(page));
          currentPage = progressState.value.currentPage;
          persistedPage = currentPage;
          setMessage(
            progressState.value.pending
              ? 'Showing progress queued on this browser; it will sync to your profile when online.'
              : 'Pages are counted when at least 20% visible. This does not confirm they were read.',
            Boolean(progressState.value.pending)
          );
        } else if (progressState.error) {
          setMessage('Your saved progress could not be loaded. New page views will be queued on this browser.', true);
        } else {
          setMessage('Pages are counted when at least 20% visible. This does not confirm they were read.', false);
        }

        updateControls();
        renderObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) void renderPage(Number(entry.target.dataset.pageNumber));
          });
        }, { root: pages, rootMargin: '500px 0px', threshold: 0 });
        viewedObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
              markViewed(Number(entry.target.dataset.pageNumber));
            }
          });
        }, { root: pages, threshold: [0.2] });
        pageElements.forEach(element => {
          renderObserver.observe(element);
          viewedObserver.observe(element);
        });
        if (currentPage > 1) goToPage(currentPage);
        window.addEventListener('resize', onResize);
      } catch (error) {
        if (!destroyed) {
          const detail = error?.message || 'Unable to load this PDF.';
          setMessage(`${detail} Try the “Open original PDF” link above.`, true);
          pages.replaceChildren();
        }
      }
    }

    function destroy() {
      destroyed = true;
      window.clearTimeout(resizeTimer);
      window.clearTimeout(saveTimer);
      window.removeEventListener('resize', onResize);
      renderObserver?.disconnect();
      viewedObserver?.disconnect();
      renderTasks.forEach(task => task.cancel());
      if (loadingTask) {
        loadingTask.destroy().catch(error => {
          if (!destroyed) setMessage(`Could not close the PDF reader: ${error.message}`, true);
        });
      } else if (pdf) {
        pdf.destroy().catch(error => {
          if (!destroyed) setMessage(`Could not close the PDF reader: ${error.message}`, true);
        });
      }
    }

    return { load, destroy };
  }

  window.initPdfReader = initPdfReader;
})();
