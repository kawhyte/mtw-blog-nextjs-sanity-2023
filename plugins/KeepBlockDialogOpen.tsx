import { useCallback, useEffect, useRef } from 'react'
import type { ArrayOfObjectsInputProps, InputProps } from 'sanity'

type Members = ArrayOfObjectsInputProps['members']

/** True when the edit box of this block, or of a link inside it, is open */
function hasOpenDialog(members: Members, blockKey: string) {
  const block = members.find(
    (member) => member.kind === 'item' && member.key === blockKey,
  )
  if (block?.kind !== 'item' || !block.open) return false
  if (block.item.schemaType.name !== 'block') return true

  // Text blocks have no box of their own, but links and inline objects do
  return block.item.members.some(
    (field) =>
      field.kind === 'field' &&
      (field.name === 'markDefs' || field.name === 'children') &&
      'members' in field.field &&
      (field.field.members as Members).some(
        (child) =>
          child.kind === 'item' &&
          child.open &&
          child.item.schemaType.name !== 'span',
      ),
  )
}

/**
 * Keeps the edit box of a photo, video, callout or link open while you type.
 *
 * Each edit inside the box makes the rich text editor behind it report its
 * selection again. Studio 3.99 treats that as moving focus out of the box, so
 * the box closed after one character. This drops repeats of the same selection
 * while the box is open. A real click elsewhere is a new selection, so it still
 * closes the box.
 */
function RichTextInput(props: ArrayOfObjectsInputProps) {
  const { members, onPathFocus } = props
  const membersRef = useRef(members)
  useEffect(() => {
    membersRef.current = members
  }, [members])
  const lastSelectionRef = useRef('')

  const handlePathFocus = useCallback<typeof onPathFocus>(
    (path, payload) => {
      const selection = payload?.selection
      if (selection) {
        const [block] = path
        const current = JSON.stringify([selection.anchor, selection.focus])
        const isRepeat = current === lastSelectionRef.current
        lastSelectionRef.current = current
        if (
          isRepeat &&
          typeof block === 'object' &&
          '_key' in block &&
          hasOpenDialog(membersRef.current, block._key)
        ) {
          return
        }
      }
      onPathFocus(path, payload)
    },
    [onPathFocus],
  )

  return props.renderDefault({ ...props, onPathFocus: handlePathFocus })
}

function isRichText(props: InputProps): props is ArrayOfObjectsInputProps {
  const { schemaType } = props
  return (
    schemaType.jsonType === 'array' &&
    schemaType.of.some((type) => type.name === 'block')
  )
}

export function KeepBlockDialogOpen(props: InputProps) {
  return isRichText(props) ? (
    <RichTextInput {...props} />
  ) : (
    props.renderDefault(props)
  )
}
