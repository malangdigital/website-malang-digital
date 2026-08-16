document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('#web-grid');
  if (!root) return;

  let list = [];

  const escape = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));

  function render(filter = 'all') {

    const filtered = list.filter(
      item => (item.image||item.heroImage) && (filter === 'all' || item.category === filter)
    );

    root.innerHTML = filtered.map(project => {

      const title =
        project.name ||
        project.title ||
        'Website Project';

      const thumbnail = (project.image||project.heroImage)
        ? `
          <div class="project-thumb ${escape(project.theme || '')}">
            <img
              src="${escape(project.image||project.heroImage)}"
              alt="${escape(title)}"
              loading="lazy"
              style="width:100%;height:100%;object-fit:cover;display:block;"
            >
          </div>
        `
        : `
          <div class="project-thumb ${escape(project.theme || '')}">
            ${escape(title)}
          </div>
        `;

      return `
        <article class="project-card">

          ${thumbnail}

          <div class="project-body">

            <span>
              ${escape(project.category)}
            </span>

            <h3>
              ${escape(title)}
            </h3>

            <p>
              ${escape(project.desc)}
            </p>

            <div class="actions">

              <a
                class="text-link"
                href="../website/project.html?slug=${encodeURIComponent(project.slug)}"
              >
                Lihat Detail →
              </a>

              ${
                project.liveUrl
                  ? `
                    <a
                      class="text-link"
                      href="${escape(project.liveUrl)}"
                      target="_blank"
                      rel="noopener"
                    >
                      Live Website ↗
                    </a>
                  `
                  : ''
              }

            </div>

          </div>

        </article>
      `;

    }).join('') || `
      <p style="font-size:12px;color:var(--muted)">
        Belum ada portfolio.
      </p>
    `;

  }


  function start() {

    list =
      Array.isArray(window.MD?.webProjects)
        ? window.MD.webProjects
        : [];

    render();


    document
      .querySelectorAll('[data-filter]')
      .forEach(button => {

        button.addEventListener('click', () => {

          document
            .querySelectorAll('[data-filter]')
            .forEach(item =>
              item.classList.remove('active')
            );

          button.classList.add('active');

          render(button.dataset.filter);

        });

      });

  }


  document.addEventListener(
    'md:catalog-ready',
    start,
    { once: true }
  );


  if (document.readyState !== 'loading') {

    setTimeout(() => {

      if (!list.length) {
        start();
      }

    }, 0);

  }

});