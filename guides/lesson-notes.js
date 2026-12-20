// Standalone guides keep their explanation and source links visible. Offer the
// optional measurement or observation beside those links for a deeper reading.
window.showLessonNote = id => {
  const panel=document.getElementById('lesson-note');
  const data=window.lessonNotes[id];
  panel.hidden=!data;
  if (panel.dataset.topic!==id) panel.open=false;
  panel.dataset.topic=id;
  panel.querySelector('[data-evidence]').textContent=data?.note||'';
  panel.querySelector('[data-experiment]').textContent=data?.experiment||'';
};
