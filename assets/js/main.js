document.addEventListener("DOMContentLoaded", () => {
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  /* Scroll progress bar */
  const scrollBar = document.getElementById("scrollProgress");
  window.addEventListener("scroll", () => {
    const h = document.documentElement;
    const scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    if (scrollBar) scrollBar.style.width = scrolled + "%";
  });

  /* Parallax léger sur la section hero (scroll) */
  const parallax = document.querySelector(".hero-parallax");
  if (parallax) {
    window.addEventListener("scroll", () => {
      const offset = window.scrollY * 0.15;
      parallax.style.transform = `translate3d(0, ${offset}px, 0)`;
    });

    /* Parallax léger sur la souris */
    document.addEventListener("mousemove", e => {
      const x = (e.clientX / window.innerWidth - 0.5) * 10;
      const y = (e.clientY / window.innerHeight - 0.5) * 10;
      parallax.style.transform = `translate3d(${x}px, ${y + window.scrollY * 0.15}px, 0)`;
    });
  }

  /* Animations d’apparition (IntersectionObserver) */
  const animated = document.querySelectorAll("[data-animate]");
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  animated.forEach(el => observer.observe(el));

  /* Contact form -> mailto */
  const contactForm = document.querySelector(".contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", e => {
      e.preventDefault();
      const name = contactForm.querySelector("#name").value.trim();
      const email = contactForm.querySelector("#email").value.trim();
      const message = contactForm.querySelector("#message").value.trim();

      const subject = encodeURIComponent(`Contact portfolio – ${name}`);
      const body = encodeURIComponent(
        `Nom : ${name}\nEmail : ${email}\n\nMessage :\n${message}`
      );
      window.location.href = `mailto:toi@exemple.com?subject=${subject}&body=${body}`;
    });
  }

  /* Projets + filtres */
  const projectsGrid = document.getElementById("projectsGrid");
  const filterTechContainer = document.getElementById("filterTech");
  const filterTypeContainer = document.getElementById("filterType");
  const sortSelect = document.getElementById("sortSelect");

  let projects = [];
  let activeTech = "Tous";
  let activeType = "Tous";

  function createChip(label, group, isActive = false) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (isActive ? " chip--active" : "");
    chip.textContent = label;
    chip.dataset.group = group;
    chip.dataset.value = label;
    chip.addEventListener("click", () => {
      if (group === "tech") activeTech = label;
      if (group === "type") activeType = label;
      updateChipStates(group, label);
      renderProjects();
    });
    return chip;
  }

  function updateChipStates(group, value) {
    const chips = document.querySelectorAll(`.chip[data-group="${group}"]`);
    chips.forEach(chip => {
      chip.classList.toggle("chip--active", chip.dataset.value === value);
    });
  }

  function buildFilters() {
    const techSet = new Set();
    const typeSet = new Set();

    projects.forEach(p => {
      p.technologies.forEach(t => techSet.add(t));
      typeSet.add(p.type);
    });

    filterTechContainer.innerHTML = "";
    filterTypeContainer.innerHTML = "";

    filterTechContainer.appendChild(createChip("Tous", "tech", true));
    filterTypeContainer.appendChild(createChip("Tous", "type", true));

    Array.from(techSet)
      .sort()
      .forEach(t => filterTechContainer.appendChild(createChip(t, "tech")));
    Array.from(typeSet)
      .sort()
      .forEach(t => filterTypeContainer.appendChild(createChip(t, "type")));
  }

  function sortProjects(list) {
    const value = sortSelect ? sortSelect.value : "date-desc";
    return list.slice().sort((a, b) => {
      if (value === "date-desc") return new Date(b.date) - new Date(a.date);
      if (value === "date-asc") return new Date(a.date) - new Date(b.date);
      if (value === "name-asc") return a.name.localeCompare(b.name);
      if (value === "name-desc") return b.name.localeCompare(a.name);
      return 0;
    });
  }

  function filterProjects() {
    return projects.filter(p => {
      const techMatch =
        activeTech === "Tous" || p.technologies.includes(activeTech);
      const typeMatch = activeType === "Tous" || p.type === activeType;
      return techMatch && typeMatch;
    });
  }

  function createProjectCard(project) {
    const card = document.createElement("article");
    card.className = "project-card";
    card.setAttribute("data-animate", "fade-up");

    const media = document.createElement("div");
    media.className = "project-media";
    const img = document.createElement("img");
    img.src = project.thumbnail || "assets/img/jabbo.jpg";
    img.alt = project.name;
    media.appendChild(img);

    const pill = document.createElement("div");
    pill.className = "project-pill";
    pill.textContent = project.type;
    media.appendChild(pill);

    const body = document.createElement("div");
    body.className = "project-body";

    const title = document.createElement("h3");
    title.className = "project-title";
    title.textContent = project.name;

    const meta = document.createElement("div");
    meta.className = "project-meta";
    const date = new Date(project.date);
    const dateSpan = document.createElement("span");
    dateSpan.textContent = date.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short"
    });
    const techSpan = document.createElement("span");
    techSpan.textContent = project.technologies.slice(0, 2).join(" • ");
    meta.appendChild(dateSpan);
    meta.appendChild(techSpan);

    const desc = document.createElement("p");
    desc.className = "project-description";
    desc.textContent = project.description;

    const tags = document.createElement("div");
    tags.className = "project-tags";
    project.technologies.forEach(t => {
      const tag = document.createElement("span");
      tag.className = "project-tag";
      tag.textContent = t;
      tags.appendChild(tag);
    });

    const links = document.createElement("div");
    links.className = "project-links";
    if (project.links.demo) {
      const aDemo = document.createElement("a");
      aDemo.href = project.links.demo;
      aDemo.target = "_blank";
      aDemo.rel = "noreferrer";
      aDemo.className = "project-link";
      aDemo.innerHTML = `Demo <span>↗</span>`;
      links.appendChild(aDemo);
    }
    if (project.links.code) {
      const aCode = document.createElement("a");
      aCode.href = project.links.code;
      aCode.target = "_blank";
      aCode.rel = "noreferrer";
      aCode.className = "project-link";
      aCode.innerHTML = `Code <span>↗</span>`;
      links.appendChild(aCode);
    }

    body.appendChild(title);
    body.appendChild(meta);
    body.appendChild(desc);
    body.appendChild(tags);
    body.appendChild(links);

    card.appendChild(media);
    card.appendChild(body);

    /* Tilt 3D */
    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      card.style.transform =
        `perspective(900px) rotateX(${y / 20}deg) rotateY(${x / 20}deg) scale(1.03)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });

    return card;
  }

  function renderProjects() {
    if (!projectsGrid) return;
    projectsGrid.innerHTML = "";
    const filtered = sortProjects(filterProjects());
    filtered.forEach((p, index) => {
      const card = createProjectCard(p);
      projectsGrid.appendChild(card);
      setTimeout(() => observer.observe(card), index * 60);
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => renderProjects());
  }

  /* Chargement des projets depuis JSON */
  fetch("data/projects.json")
    .then(res => res.json())
    .then(data => {
      projects = data;
      buildFilters();
      renderProjects();
    })
    .catch(err => {
      console.error("Erreur de chargement des projets:", err);
    });

  /* Boutons magnétiques */
  document.querySelectorAll(".btn").forEach(btn => {
    btn.addEventListener("mousemove", e => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.08}px, ${y * 0.08}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
});
