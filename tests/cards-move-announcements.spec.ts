import { expect, test, type Page } from '@playwright/test'
import { findCardTile, pickUpCardByKeyboard } from './helpers/card-drag-gestures'
import { buildColumnBoardRows } from './helpers/column-board-rows'
import { openColumnBoard } from './helpers/column-board-page'

// Screen-reader copy for a keyboard card move, exactly as in the F3 screen spec.
const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'To do', cardTitles: ['Plan launch', 'Update FAQ', 'Fix bug'] },
    { name: 'Doing', cardTitles: ['Record demo', 'Write post'] },
  ],
})

const CARD_INSTRUCTIONS =
  'To move a card, press Space. Use the up and down arrow keys to move it within a column, ' +
  'and the left and right arrow keys to move it to another column. ' +
  'Press Space or Enter to drop it, or Escape to cancel.'

/** The drag live region (role status) while it speaks about this card. */
function findCardAnnouncer(page: Page) {
  return page.getByRole('status').filter({ hasText: 'card Plan launch' })
}

test('test_AC_4_card_tile_is_named_by_its_title_and_describes_the_keyboard_move', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  const tile = findCardTile(page, 'Plan launch')

  await expect(tile).toHaveAttribute('aria-roledescription', 'card')
  await expect(tile).toHaveAttribute('tabindex', '0')
  await expect(tile).toHaveAccessibleName('Plan launch')
  await expect(tile).toHaveAccessibleDescription(CARD_INSTRUCTIONS)
})

test('test_AC_4_keyboard_card_move_announces_pick_up_move_drop_and_cancel', async ({ page }) => {
  await openColumnBoard(page, ROWS)
  const announcer = findCardAnnouncer(page)

  await pickUpCardByKeyboard(page, 'Plan launch')
  await expect(announcer).toHaveText('Picked up card Plan launch. Column To do, position 1 of 3.')
  await page.keyboard.press('ArrowRight')
  await expect(announcer).toHaveText('Card Plan launch is now in column Doing, position 1 of 3.')
  await page.keyboard.press('Space')
  await expect(announcer).toHaveText('Card Plan launch dropped in column Doing, position 1 of 3.')
  await expect(findCardTile(page, 'Plan launch')).not.toHaveAttribute('aria-pressed', 'true')

  await pickUpCardByKeyboard(page, 'Plan launch')
  await expect(announcer).toHaveText('Picked up card Plan launch. Column Doing, position 1 of 3.')
  await page.keyboard.press('ArrowDown')
  await expect(announcer).toHaveText('Card Plan launch is now in column Doing, position 2 of 3.')
  await page.keyboard.press('Escape')
  await expect(announcer).toHaveText(
    'Move cancelled. Card Plan launch is back in column Doing, position 1 of 3.',
  )
})
