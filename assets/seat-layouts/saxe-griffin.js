(() => {
  const root = document.querySelector('.saxe-griffin-guide');
  if (!root || !window.VSSeatInteractions) return;

  const tierButtons = Array.from(root.querySelectorAll('.saxe-griffin-tier button'));
  const sections = tierButtons.map(button => ({
    id: button.dataset.zone,
    label: button.textContent.trim(),
    description: button.closest('.saxe-griffin-tier').querySelector('p').textContent.trim()
  }));

  window.VSSeatInteractions.mount({
    root,
    controls: root.querySelectorAll('button[data-zone]'),
    sections,
    hitSelector: '.saxe-griffin-hit',
    getId: button => button.dataset.zone
  });
  tierButtons.forEach(button => { button.hidden = false; });
})();
