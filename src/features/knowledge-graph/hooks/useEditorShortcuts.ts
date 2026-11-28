import { useHotkey, isTypingTarget } from '@/hooks/useHotkey'
import { useEditorStore } from '../store/editor-store'
import type { EditorActions } from './useEditorActions'

interface Options {
  actions: EditorActions
  onSave: () => void
  onFocusSearch: () => void
  onToggleList: () => void
}

export function useEditorShortcuts({ actions, onSave, onFocusSearch, onToggleList }: Options) {
  useHotkey(
    () => true,
    (e) => {
      const mod = e.metaKey || e.ctrlKey
      const key = e.key.toLowerCase()
      const s = useEditorStore.getState()
      if (mod && key === 's') {
        e.preventDefault()
        onSave()
        return
      }
      if (mod && key === 'f') {
        e.preventDefault()
        onFocusSearch()
        return
      }
      if (isTypingTarget(e.target) || document.querySelector('[role="dialog"],[role="menu"]')) return
      if (mod && key === 'z') {
        e.preventDefault()
        if (e.shiftKey) s.redo()
        else s.undo()
        return
      }
      if (mod && key === 'y') {
        e.preventDefault()
        s.redo()
        return
      }
      if (mod || e.altKey) return
      if (e.shiftKey && e.code === 'Digit1') {
        e.preventDefault()
        actions.fit()
        return
      }
      switch (key) {
        case 'escape':
          if (s.connectFrom || s.tool === 'connect') s.cancelConnection()
          if (s.tool !== 'select') s.setTool('select')
          else s.select(null)
          break
        case 'delete':
        case 'backspace':
          if (s.readOnly) return
          e.preventDefault()
          actions.deleteSelection()
          break
        case 'n':
          e.preventDefault()
          if (s.selectedId) actions.addRelated(s.selectedId)
          else actions.addAt('concept')
          break
        case 'q':
          e.preventDefault()
          if (s.selectedId) actions.addRelated(s.selectedId, 'question')
          else actions.addAt('question')
          break
        case 'c':
          if (!s.readOnly) actions.connectFromSelection()
          break
        case 'e':
          if (s.selectedId && !s.readOnly) {
            e.preventDefault()
            s.setEditing(s.selectedId)
          }
          break
        case 'f':
          s.toggleFocusMode()
          break
        case 'v':
          s.setTool('select')
          break
        case 'h':
          s.setTool('pan')
          break
        case 'l':
          onToggleList()
          break
      }
    },
  )
}
