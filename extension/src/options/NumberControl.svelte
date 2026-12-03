<script>
  export let id;
  export let descriptionId;
  export let value;
  export let min;
  export let max;
  export let disabled = false;
  export let onCommit;

  let editing = false;
  let draft = '';
  let drag;

  $: if (!editing) draft = String(value);

  function limit(number) {
    return Math.max(min, Math.min(max, Math.round(number)));
  }

  function commit() {
    const number = draft.trim() === '' ? value : Number(draft);
    const next = Number.isFinite(number) ? limit(number) : value;
    drag = undefined;
    editing = false;
    draft = String(next);
    if (next !== value) onCommit(next);
  }

  function keydown(event) {
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    event.preventDefault();
    if (event.key === 'Escape') draft = String(value);
    event.currentTarget.blur();
  }

  function startDrag(event) {
    if (event.pointerType !== 'mouse' || event.button !== 0 || editing) return;
    drag = { pointer: event.pointerId, startX: event.clientX, value, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (drag?.pointer !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(delta) < 4) return;
    drag.moved = true;
    draft = String(limit(drag.value + delta));
  }

  function finishDrag(event) {
    if (drag?.pointer !== event.pointerId) return;
    const moved = drag.moved;
    drag = undefined;
    if (moved) event.currentTarget.blur();
  }

  function cancelDrag(event) {
    if (drag?.pointer !== event.pointerId) return;
    draft = String(value);
    finishDrag(event);
  }
</script>

<input {id} class="egui-number-control" class:dragging={drag?.moved} type="number" {min} {max} step="1"
  {disabled} aria-describedby={descriptionId} value={draft}
  onfocus={() => editing = true} onblur={commit}
  oninput={event => draft = event.currentTarget.value} onkeydown={keydown}
  onpointerdown={startDrag} onpointermove={moveDrag} onpointerup={finishDrag} onpointercancel={cancelDrag} />
