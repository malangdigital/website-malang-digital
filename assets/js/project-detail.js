document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('#project-detail');
  if (!root) return;

  const escape = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

  const slug =
    new URLSearchParams(window.location.search).get('slug') || '';

  function showLoading() {
    root.innerHTML = `
      <div class="form-card">
        <p>Memuat detail project...</p>
      </div>
    `;
  }

  function showNotFound() {
    root.innerHTML = `
      <div class="form-card">
        <h3>Project tidak ditemukan.</h3>

        <p>
          Project dengan slug
          <strong>${escape(slug)}</strong>
          tidak tersedia atau sudah dinonaktifkan.
        </p>

        <a
          class="btn btn-secondary"
          href="../website/portfolio.html"
        >
          Kembali ke Portfolio
        </a>
      </div>
    `;
  }

  function renderDetail(project, list) {
    if (!project) {
      showNotFound();
      return;
    }

    const title =
      project.name || project.title || 'Project Website';

    const visual = project.image
      ? `
        <img
          class="detail-image"
          src="${escape(project.image)}"
          alt="${escape(title)}"
        >
      `
      : `
        <div class="detail-cover ${escape(project.theme || '')}">
          <div>
            <small>
              ${escape(project.category)}
            </small>

            <h2>
              ${escape(title)}
            </h2>

            <p>
              Website Project
            </p>
          </div>
        </div>
      `;

    const liveButton = project.liveUrl
      ? `
        <a
          class="btn btn-primary"
          href="${escape(project.liveUrl)}"
          target="_blank"
          rel="noopener"
        >
          Lihat Website ↗
        </a>
      `
      : `
        <span
          class="btn btn-primary"
          style="opacity:.6;cursor:not-allowed;"
        >
          Website belum tersedia
        </span>
      `;

    const related = list
      .filter(item => item.slug !== project.slug)
      .slice(0, 3);

    root.innerHTML = `
      <div class="detail-grid">

        <div>
          ${visual}
        </div>

        <div class="detail-copy">

          <p class="eyebrow">
            DETAIL PROJECT
          </p>

          <h1>
            ${escape(title)}
          </h1>

          <p style="color:var(--muted);font-size:13px">
            ${escape(project.desc)}
          </p>

          <div class="price-strip">

            <span>
              Kategori
            </span>

            <strong>
              ${escape(project.category)}
            </strong>

          </div>

          <ul class="feature-list">
            <li>Responsive desktop & mobile</li>
            <li>Struktur halaman sesuai kebutuhan</li>
            <li>CTA WhatsApp / kontak</li>
            <li>SEO-ready structure</li>
            <li>Custom design</li>
          </ul>

          <div class="actions">

            ${liveButton}

            <a
              class="btn btn-secondary"
              href="../order/website.html?project=${encodeURIComponent(title)}"
            >
              Pesan Project Serupa
            </a>

          </div>

        </div>

      </div>


      ${
        related.length
          ? `
            <section
              class="section"
              style="padding-bottom:0"
            >

              <div class="section-heading">

                <p class="eyebrow">
                  PROJECT LAINNYA
                </p>

                <h2>
                  Lihat project lainnya
                </h2>

              </div>


              <div class="related-grid">

                ${related.map(item => {

                  const itemTitle =
                    item.name ||
                    item.title ||
                    'Website Project';

                  return `
                    <a
                      class="template-card"
                      style="text-decoration:none"
                      href="../website/project.html?slug=${encodeURIComponent(item.slug)}"
                    >

                      ${
                        item.image
                          ? `
                            <div class="template-cover image-cover">

                              <img
                                src="${escape(item.image)}"
                                alt="${escape(itemTitle)}"
                                loading="lazy"
                              >

                            </div>
                          `
                          : `
                            <div class="template-cover ${escape(item.theme || '')}">
                              ${escape(itemTitle)}
                            </div>
                          `
                      }


                      <div class="template-meta">

                        <small>
                          ${escape(item.category)}
                        </small>

                        <h3>
                          ${escape(itemTitle)}
                        </h3>

                      </div>

                    </a>
                  `;
                }).join('')}

              </div>

            </section>
          `
          : ''
      }
    `;
  }


  async function loadDetail() {

    showLoading();

    const gasUrl =
      window.MD_CONFIG &&
      window.MD_CONFIG.GAS_URL
        ? window.MD_CONFIG.GAS_URL
        : '';


    /*
     * Ambil data portfolio Website langsung dari GAS.
     */
    if (gasUrl) {

      try {

        const response = await fetch(
          `${gasUrl}?action=catalog_list`,
          {
            cache: 'no-store'
          }
        );

        const data = await response.json();

        if (
          data.ok &&
          Array.isArray(data.items)
        ) {

          const list = data.items.filter(
            item =>
              item.type === 'website' &&
              item.active !== false
          );

          const project = list.find(
            item =>
              String(item.slug || '') === String(slug)
          );

          renderDetail(project, list);

          return;
        }

      } catch (error) {

        console.warn(
          '[Malang Digital] Gagal mengambil portfolio Website dari GAS:',
          error
        );

      }
    }


    /*
     * Fallback lokal.
     * Tetap mencari berdasarkan slug.
     */
    const localList =
      Array.isArray(window.MD?.webProjects)
        ? window.MD.webProjects
        : [];

    const localProject = localList.find(
      item =>
        String(item.slug || '') === String(slug)
    );

    renderDetail(localProject, localList);
  }


  loadDetail();
});