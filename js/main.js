// ─── NAV: darken when scrolled past hero ──────────────────────────────────────
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > window.innerHeight * 0.85);
});

// ─── NAV: highlight active section link on scroll ─────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 100) current = sec.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.style.color = link.getAttribute('href') === '#' + current
      ? 'var(--gold2)'
      : '';
  });
});

// ─── CONTACT FORM: open mailto and show success message ───────────────────────
function handleSubmit(e) {
  e.preventDefault();
  const fname   = document.getElementById('fname').value;
  const lname   = document.getElementById('lname').value;
  const email   = document.getElementById('email').value;
  const subject = document.getElementById('subject').value;
  const message = document.getElementById('message').value;

  const body = `Name: ${fname} ${lname}%0AEmail: ${email}%0ASubject: ${subject}%0A%0AMessage:%0A${encodeURIComponent(message)}`;
  window.location.href = `mailto:jsalerno02081994@gmail.com?subject=Tutoring Inquiry – ${encodeURIComponent(subject)}&body=${body}`;

  document.getElementById('formSuccess').style.display = 'block';
  document.getElementById('contactForm').reset();
}

// ─── FADE-IN: animate cards into view on scroll ───────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity   = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.subject-group, .why-card, .testimonial-card, .stat-card').forEach(el => {
  el.style.opacity   = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});
