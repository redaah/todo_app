import {
  closestCenter,
  type ClientRect,
  type Collision,
  type CollisionDetection,
  type DroppableContainer,
} from '@dnd-kit/core'
import { readBoardDragItemData, readBoardDropTargetData } from './board-drag-items'

interface Point {
  x: number
  y: number
}

interface MeasuredTarget {
  container: DroppableContainer
  rect: ClientRect
  kind: string
  itemId: string
  parentId: string
}

function readCentre(rect: ClientRect): Point {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

function contains(rect: ClientRect, point: Point): boolean {
  return (
    point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom
  )
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function toCollision(target: MeasuredTarget): Collision[] {
  return [{ id: target.container.id, data: { droppableContainer: target.container, value: 0 } }]
}

function nearestToPoint(targets: MeasuredTarget[], point: Point): MeasuredTarget | undefined {
  return [...targets].sort(
    (a, b) => distance(readCentre(a.rect), point) - distance(readCentre(b.rect), point),
  )[0]
}

/**
 * The card list under the point, or (below a short list, still inside its column's width) the
 * list above the point: dropping under a column's last card puts the card at its end.
 */
function findListAtPoint(lists: MeasuredTarget[], point: Point): MeasuredTarget | undefined {
  const listUnderPoint = lists.find((list) => contains(list.rect, point))
  if (listUnderPoint !== undefined) return listUnderPoint
  return lists.find(
    (list) => point.x >= list.rect.left && point.x <= list.rect.right && point.y >= list.rect.top,
  )
}

/**
 * Finds what a dragged card is over. The point is the pointer (mouse, touch) or the centre of
 * the lifted card (keyboard). A card under the point wins; on a list's empty space the card
 * goes to the list (empty, or below its last card) or to the nearest card (a gap between
 * cards). Outside every list nothing is hit, so a drop there cancels.
 */
function detectCardCollisions(
  point: Point,
  droppableContainers: DroppableContainer[],
  droppableRects: Map<DroppableContainer['id'], ClientRect>,
): Collision[] {
  const targets: MeasuredTarget[] = []
  for (const container of droppableContainers) {
    const target = readBoardDropTargetData(container.data.current)
    const rect = droppableRects.get(container.id)
    if (target === null || rect === undefined || target.kind === 'column') continue
    targets.push({ container, rect, ...target })
  }
  const cards = targets.filter((target) => target.kind === 'card')
  const cardUnderPoint = nearestToPoint(
    cards.filter((card) => contains(card.rect, point)),
    point,
  )
  if (cardUnderPoint !== undefined) return toCollision(cardUnderPoint)

  const list = findListAtPoint(
    targets.filter((target) => target.kind === 'card-list'),
    point,
  )
  if (list === undefined) return []
  const cardsInList = cards.filter((card) => card.parentId === list.itemId)
  const lastCardBottom = Math.max(...cardsInList.map((card) => card.rect.bottom))
  if (cardsInList.length === 0 || point.y >= lastCardBottom) return toCollision(list)
  const nearestCard = nearestToPoint(cardsInList, point)
  return nearestCard === undefined ? toCollision(list) : toCollision(nearestCard)
}

/** Columns keep dnd-kit's closestCenter; cards use detectCardCollisions. */
export const detectBoardCollisions: CollisionDetection = (args) => {
  const activeItem = readBoardDragItemData(args.active.data.current)
  if (activeItem?.kind !== 'card') return closestCenter(args)
  const point = args.pointerCoordinates ?? readCentre(args.collisionRect)
  return detectCardCollisions(point, args.droppableContainers, args.droppableRects)
}
