import { useCallback, useRef } from 'react'
import type { InputProps, PortableTextInputProps } from 'sanity'
import { isArrayOfBlocksInputProps } from 'sanity'

type OnPathFocus = PortableTextInputProps['onPathFocus']

// Works around a Sanity bug: editing a block (photo, video, callout...) inside
// rich text closed its edit window after one character. Every keystroke syncs
// the new value into the text editor, which then reports its old selection
// again. The Studio reads that as focus moving back to the text and closes the
// window. Here we skip that repeat while the cursor is in an open edit window.
function RichTextInput(props: PortableTextInputProps) {
  const { elementProps, members, onPathFocus } = props
  const lastSelection = useRef<string | null>(null)
  const editorElement = elementProps.ref
  const hasOpenItem = members.some(
    (member) => member.kind === 'item' && member.open,
  )

  const handlePathFocus = useCallback<OnPathFocus>(
    (path, payload) => {
      if (payload?.selection) {
        const selection = JSON.stringify(payload.selection)
        const isRepeat = selection === lastSelection.current
        lastSelection.current = selection

        const isTypingElsewhere = !editorElement.current?.contains(
          document.activeElement,
        )
        if (isRepeat && hasOpenItem && isTypingElsewhere) return
      }
      onPathFocus(path, payload)
    },
    [editorElement, hasOpenItem, onPathFocus],
  )

  return props.renderDefault({
    ...props,
    onPathFocus: handlePathFocus,
  } as PortableTextInputProps)
}

export function KeepBlockDialogOpen(props: InputProps) {
  return isArrayOfBlocksInputProps(props) ? (
    <RichTextInput {...(props as PortableTextInputProps)} />
  ) : (
    props.renderDefault(props)
  )
}
