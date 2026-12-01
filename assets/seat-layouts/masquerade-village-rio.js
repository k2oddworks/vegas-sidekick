(() => {
  const root = document.querySelector('.rio-seat-guide');
  if (!root || !window.VSSeatInteractions) return;

  const tierButtons = Array.from(root.querySelectorAll('.rio-seat-tier button'));
  const sections = tierButtons.map(button => ({
    id: button.dataset.zone,
    label: button.textContent.trim(),
    description: button.closest('.rio-seat-tier').querySelector('p').textContent.trim()
  }));

  window.VSSeatInteractions.mount({
    root,
    controls: root.querySelectorAll('button[data-zone]'),
    sections,
    hitSelector: '.rio-seat-hit',
    getId: button => button.dataset.zone
  });
  tierButtons.forEach(button => { button.hidden = false; });
})();
