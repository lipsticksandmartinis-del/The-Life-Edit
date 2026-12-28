import { closestCenter, DndContext, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import type { ReactNode } from 'react'
import { cx, IconBtn } from './kit'
export const useDragSensors = () => useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
/** Drag to reorder, with a keyboard-operable handle. onMove gets the new order and the index that moved. */
export function SortList<T extends { id: string }>({ items, onMove, render, grid, className }: { items: T[]; onMove: (next: T[], moved: number) => void; render: (item: T, handle: ReactNode) => ReactNode; grid?: boolean; className?: string }) {
  const end = ({ active, over }: DragEndEvent) => { if (!over || active.id === over.id) return; const a = items.findIndex((i) => i.id === active.id), b = items.findIndex((i) => i.id === over.id); onMove(arrayMove(items, a, b), b) }
  return <DndContext sensors={useDragSensors()} collisionDetection={closestCenter} onDragEnd={end}><SortableContext items={items.map((i) => i.id)} strategy={grid ? rectSortingStrategy : verticalListSortingStrategy}><ul className={cx('list', className)}>{items.map((i) => <Item key={i.id} id={i.id}>{(h) => render(i, h)}</Item>)}</ul></SortableContext></DndContext>
}
function Item({ id, children }: { id: string; children: (h: ReactNode) => ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  return <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cx(isDragging && 'dragging')}>{children(<button type="button" className="grip" aria-label="Drag to reorder" {...attributes} {...listeners}><GripVertical size={14} /></button>)}</li>
}
export const Arrows = ({ i, n, move, what }: { i: number; n: number; move: (to: number) => void; what: string }) => <span className="arrows"><IconBtn className="sm" label={`Move ${what} up`} disabled={i === 0} onClick={() => move(i - 1)}><ArrowUp size={13} /></IconBtn><IconBtn className="sm" label={`Move ${what} down`} disabled={i === n - 1} onClick={() => move(i + 1)}><ArrowDown size={13} /></IconBtn></span>
export { arrayMove }
