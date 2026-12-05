/*
 * Column-resizable documentation tables.
 *
 * VitePress renders wide reference tables that can outgrow the content
 * column. We keep every table inside that column and let long code spans
 * wrap. Each column boundary then gets a drag handle, so a reader can
 * rebalance widths instead of scrolling the page sideways.
 *
 * This is client-only progressive enhancement: without JavaScript the table
 * keeps the default horizontal scroll from the VitePress theme.
 */

const MIN_COLUMN_PX = 64

type Column = HTMLTableColElement

function columnsOf(table: HTMLTableElement): Column[] {
  const colgroup = table.querySelector('colgroup')
  if (!colgroup) return []
  return Array.from(colgroup.children) as Column[]
}

function percent(value: number, total: number): number {
  return total > 0 ? (value / total) * 100 : 0
}

function setWidths(cols: Column[], widths: number[], total: number): void {
  cols.forEach((col, index) => {
    col.style.width = `${percent(widths[index], total)}%`
  })
}

/** Switch the table to fixed layout once, preserving its current auto widths. */
function ensureColumns(table: HTMLTableElement): Column[] {
  const headers = Array.from(table.tHead?.rows[0]?.cells ?? [])
  if (headers.length === 0) return []
  const existing = columnsOf(table)
  if (existing.length === headers.length) return existing

  const tableWidth = table.getBoundingClientRect().width
  if (tableWidth <= 0) return []

  const widths = headers.map((cell) => cell.getBoundingClientRect().width)
  const colgroup = document.createElement('colgroup')
  widths.forEach((width) => {
    const col = document.createElement('col')
    col.style.width = `${percent(width, tableWidth)}%`
    colgroup.append(col)
  })
  table.prepend(colgroup)
  table.style.tableLayout = 'fixed'
  table.style.width = '100%'
  return columnsOf(table)
}

function startResize(event: PointerEvent, table: HTMLTableElement, index: number): void {
  const cols = ensureColumns(table)
  if (index + 1 >= cols.length) return

  event.preventDefault()
  const tableWidth = table.getBoundingClientRect().width
  if (tableWidth <= 0) return

  const start = cols.map((col) => (Number.parseFloat(col.style.width) / 100) * tableWidth)
  const pairTotal = start[index] + start[index + 1]
  const min = Math.min(MIN_COLUMN_PX, pairTotal / 2)
  const startX = event.clientX
  const handle = event.currentTarget as HTMLElement

  if (handle.setPointerCapture) {
    try {
      handle.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is a nicety; dragging still works without it.
    }
  }

  const onMove = (move: PointerEvent) => {
    const first = Math.min(
      Math.max(start[index] + (move.clientX - startX), min),
      pairTotal - min,
    )
    const next = start.slice()
    next[index] = first
    next[index + 1] = pairTotal - first
    setWidths(cols, next, tableWidth)
  }

  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    if (handle.hasPointerCapture?.(event.pointerId)) {
      handle.releasePointerCapture(event.pointerId)
    }
  }

  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function resizeWithKeyboard(
  event: KeyboardEvent,
  table: HTMLTableElement,
  index: number,
): void {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  const cols = ensureColumns(table)
  if (index + 1 >= cols.length) return

  event.preventDefault()
  const tableWidth = table.getBoundingClientRect().width
  if (tableWidth <= 0) return

  const current = cols.map((col) => (Number.parseFloat(col.style.width) / 100) * tableWidth)
  const pairTotal = current[index] + current[index + 1]
  const min = Math.min(MIN_COLUMN_PX, pairTotal / 2)
  const step = 16
  const first = Math.min(
    Math.max(current[index] + (event.key === 'ArrowRight' ? step : -step), min),
    pairTotal - min,
  )
  const next = current.slice()
  next[index] = first
  next[index + 1] = pairTotal - first
  setWidths(cols, next, tableWidth)
}

function enhance(table: HTMLTableElement): void {
  if (table.dataset.resizable === 'true') return
  const header = table.tHead?.rows[0]
  if (!header || header.cells.length < 2) return

  const wrapper = document.createElement('div')
  wrapper.className = 'table-scroll'
  table.before(wrapper)
  wrapper.append(table)

  table.classList.add('resizable-table')
  table.dataset.resizable = 'true'

  const headers = Array.from(header.cells)
  headers.forEach((cell, index) => {
    if (index === headers.length - 1) return
    cell.classList.add('resizable-th')

    const handle = document.createElement('span')
    handle.className = 'col-resizer'
    handle.tabIndex = 0
    handle.title = 'Drag to resize'
    handle.setAttribute('role', 'separator')
    handle.setAttribute('aria-orientation', 'vertical')
    handle.setAttribute(
      'aria-label',
      `Resize column ${cell.textContent?.trim() || index + 1}`,
    )
    handle.addEventListener('pointerdown', (event) => startResize(event, table, index))
    handle.addEventListener('keydown', (event) => resizeWithKeyboard(event, table, index))
    cell.append(handle)
  })
}

function enhanceAll(): void {
  for (const table of document.querySelectorAll<HTMLTableElement>(
    '.vp-doc table:not([data-resizable])',
  )) {
    enhance(table)
  }
}

export function installTableResizing(router: {
  onAfterRouteChange?: (to: string) => unknown
}): void {
  if (typeof window === 'undefined') return

  const run = () => {
    // Let Vue finish rendering the page before measuring column widths.
    window.requestAnimationFrame(() => window.requestAnimationFrame(enhanceAll))
  }

  const previous = router.onAfterRouteChange
  router.onAfterRouteChange = (to: string) => {
    previous?.(to)
    run()
  }
  window.addEventListener('load', run, { once: true })
  run()
}
