document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('#template-detail');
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
        <p>Memuat detail katalog...</p>
      </div>
    `;
  }

  function showNotFound() {
    root.innerHTML = `
      <div class="form-card">
        <h3>Katalog tidak ditemukan.</h3>
        <p>
          Template dengan slug
          <strong>${escape(slug)}</strong>
          tidak tersedia atau sudah dinonaktifkan.
        </p>

        <a
          class="btn btn-secondary"
          href="../undangan/portfolio.html"
        >
          Kembali ke Portofolio
        </a>
      </div>
    `;
  }

  function renderDetail(template, list) {
    if (!template) {
      showNotFound();
      return;
    }

    const hero = template.heroImage || template.image
      ? `
        <img
          class="detail-image"
          src="${escape(template.heroImage || template.image)}"
          alt="${escape(template.name)}"
        >
      `
      : `
        <div class="detail-cover ${escape(template.theme)}">
          <div>
            <small>${escape(template.category)}</small>
            <h2>${escape(template.name)}</h2>
            <p>Undangan Digital</p>
          </div>
        </div>
      `;

    const live =
      template.demoUrl && template.demoUrl !== '#'
        ? `
          <a
            class="btn btn-primary"
            href="${escape(template.demoUrl)}"
            target="_blank"
            rel="noopener"
          >
            Lihat Live Demo ↗
          </a>
        `
        : `
          <span
            class="btn btn-primary"
            style="opacity:.6;cursor:not-allowed;"
          >
            Live Demo belum tersedia
          </span>
        `;

    const related = list
      .filter(item => item.slug !== template.slug)
      .slice(0, 3);

    root.innerHTML = `
      <div class="detail-grid">

        <div>
          ${hero}
        </div>

        <div class="detail-copy">

          <p class="eyebrow">
            DETAIL TEMPLATE
          </p>

          <h1>
            ${escape(template.name)}
          </h1>

          <p style="color:var(--muted);font-size:13px">
            ${escape(template.desc)}
          </p>

          <div class="price-strip">
            <span>Kategori</span>
            <strong>
              ${escape(template.category)}
            </strong>
          </div>

          <ul class="feature-list">
            <li>Countdown & Google Maps</li>
            <li>RSVP & buku tamu</li>
            <li>Galeri & musik</li>
            <li>Responsive mobile</li>
            <li>Fitur mengikuti paket yang dipilih</li>
          </ul>

          <div class="actions">

            ${live}

            <a
              class="btn btn-secondary"
              href="../order/undangan.html?template=${encodeURIComponent(template.name)}"
            >
              Pesan Template Ini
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
                  TEMPLATE TERKAIT
                </p>

                <h2>
                  Lihat desain lainnya
                </h2>
              </div>

              <div class="related-grid">

                ${related.map(item => `
                  <a
                    class="template-card"
                    style="text-decoration:none"
                    href="../undangan/template.html?slug=${encodeURIComponent(item.slug)}"
                  >

                    ${
                      item.image
                        ? `
                          <div class="template-cover image-cover">
                            <img
                              src="${escape(item.image)}"
                              alt="${escape(item.name)}"
                              loading="lazy"
                            >
                          </div>
                        `
                        : `
                          <div class="template-cover ${escape(item.theme)}">
                            ${escape(item.name)}
                          </div>
                        `
                    }

                    <div class="template-meta">
                      <small>
                        ${escape(item.category)}
                      </small>

                      <h3>
                        ${escape(item.name)}
                      </h3>
                    </div>

                  </a>
                `).join('')}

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
     * 1. Ambil langsung dari GAS.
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
              item.type === 'invitation' &&
              item.active !== false
          );

          const template = list.find(
            item =>
              String(item.slug || '') === String(slug)
          );

          renderDetail(template, list);
          return;
        }

      } catch (error) {
        console.warn(
          '[Malang Digital] Gagal mengambil detail katalog dari GAS:',
          error
        );
      }
    }

    /*
     * 2. Fallback lokal jika GAS tidak tersedia.
     * Tetap mencari berdasarkan slug.
     */
    const localList =
      Array.isArray(window.MD?.invitationTemplates)
        ? window.MD.invitationTemplates
        : [];

    const localTemplate = localList.find(
      item =>
        String(item.slug || '') === String(slug)
    );

    renderDetail(localTemplate, localList);
  }

  loadDetail();
});