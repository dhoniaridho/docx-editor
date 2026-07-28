/**
 * Shared mark utility functions
 *
 * setMark, removeMark, isMarkActive, getMarkAttr, marksToTextFormatting, textFormattingToMarks, clearFormatting
 */

import { AllSelection, type Command, type EditorState, type Transaction } from 'prosemirror-state';
import type { MarkType, Mark, Schema } from 'prosemirror-model';
import type { TextFormatting } from '../../../types/document';

type MarkAttrs = Record<string, unknown>;

// ============================================================================
// PARAGRAPH DEFAULT FORMATTING HELPERS
// ============================================================================

function marksToTextFormatting(marks: readonly Mark[]): TextFormatting {
  const formatting: TextFormatting = {};

  for (const mark of marks) {
    switch (mark.type.name) {
      case 'bold':
        formatting.bold = true;
        break;
      case 'italic':
        formatting.italic = true;
        break;
      case 'underline':
        formatting.underline = { style: mark.attrs.style || 'single' };
        break;
      case 'strike':
        formatting.strike = true;
        break;
      case 'textColor':
        formatting.color = mark.attrs;
        break;
      case 'highlight':
        formatting.highlight = mark.attrs.color;
        break;
      case 'fontSize':
        formatting.fontSize = mark.attrs.size;
        break;
      case 'fontFamily':
        formatting.fontFamily = {
          ascii: mark.attrs.ascii,
          hAnsi: mark.attrs.hAnsi,
        };
        break;
      case 'superscript':
        formatting.vertAlign = 'superscript';
        break;
      case 'subscript':
        formatting.vertAlign = 'subscript';
        break;
    }
  }

  return formatting;
}

/**
 * Mirror the cursor's stored marks into the paragraph's `defaultTextFormatting`
 * attr so an empty paragraph renders with the right caret height/font.
 *
 * IMPORTANT: callers must invoke this BEFORE `tr.setStoredMarks(...)`. The
 * `setNodeMarkup` step appended here clears `tr.storedMarks` (every step does —
 * see prosemirror-state Transaction.addStep), so stored marks must be set last.
 * Marks are passed in explicitly rather than read off `tr.storedMarks` for the
 * same reason.
 */
function saveStoredMarksToParagraph(
  state: EditorState,
  tr: Transaction,
  marks: readonly Mark[]
): Transaction {
  const { $from } = state.selection;
  const paragraph = $from.parent;

  if (paragraph.type.name !== 'paragraph') return tr;
  if (paragraph.textContent.length > 0) return tr;

  if (marks.length === 0) {
    return tr.setNodeMarkup($from.before(), undefined, {
      ...paragraph.attrs,
      defaultTextFormatting: null,
    });
  }

  const defaultTextFormatting = marksToTextFormatting(marks);

  return tr.setNodeMarkup($from.before(), undefined, {
    ...paragraph.attrs,
    defaultTextFormatting,
  });
}

// ============================================================================
// CORE MARK COMMANDS
// ============================================================================

/**
 * Apply a new stored-mark set at a collapsed cursor and mirror it into the
 * paragraph's defaultTextFormatting. Order matters: setNodeMarkup runs first
 * because every transform step clears tr.storedMarks, so setStoredMarks must
 * be the last mutation.
 */
function dispatchStoredMarks(
  state: EditorState,
  dispatch: (tr: Transaction) => void,
  marks: readonly Mark[]
): void {
  let tr = state.tr;
  tr = saveStoredMarksToParagraph(state, tr, marks);
  tr.setStoredMarks(marks);
  dispatch(tr);
}

export function setMark(markType: MarkType, attrs: MarkAttrs): Command {
  return (state, dispatch) => {
    const { from, to, empty } = state.selection;
    const mark = markType.create(attrs);

    if (empty) {
      if (dispatch) {
        const current = state.storedMarks || state.selection.$from.marks();
        const sansType = markType.isInSet(current)
          ? current.filter((m) => m.type !== markType)
          : current;
        dispatchStoredMarks(state, dispatch, [...sansType, mark]);
      }
      return true;
    }

    if (dispatch) {
      let tr = state.tr.addMark(from, to, mark);

      // Also update defaultTextFormatting for empty paragraphs in range
      // Use state.doc for stable iteration during transaction
      state.doc.nodesBetween(from, to, (node, pos) => {
        if (node.type.name === 'paragraph' && node.textContent.length === 0) {
          const currentFormatting = node.attrs.defaultTextFormatting || {};
          const currentMarks = textFormattingToMarks(currentFormatting, state.schema);
          const nextMarks = [...currentMarks.filter((m) => m.type !== markType), mark];
          const nextFormatting = marksToTextFormatting(nextMarks);

          tr = tr.setNodeMarkup(pos, undefined, {
            ...node.attrs,
            defaultTextFormatting: Object.keys(nextFormatting).length > 0 ? nextFormatting : null,
          });
        }
      });

      // Only scroll into view for small selections; for Select All, scrolling to the end is jarring
      const isAllSelection = 
        (from === 0 && to === state.doc.content.size) || 
        (state.selection instanceof AllSelection) ||
        (state.selection.constructor.name === 'AllSelection');

      if (isAllSelection) {
        dispatch(tr);
      } else {
        dispatch(tr.scrollIntoView());
      }
    }
    return true;
  };
}

export function removeMark(markType: MarkType): Command {
  return (state, dispatch) => {
    const { from, to, empty } = state.selection;

    if (empty) {
      if (dispatch) {
        const current = state.storedMarks || state.selection.$from.marks();
        const next = current.filter((m) => m.type !== markType);
        dispatchStoredMarks(state, dispatch, next);
      }
      return true;
    }

    if (dispatch) {
      let tr = state.tr.removeMark(from, to, markType);

      // Also update defaultTextFormatting for empty paragraphs in range
      state.doc.nodesBetween(from, to, (node, pos) => {
        if (node.type.name === 'paragraph' && node.textContent.length === 0) {
          const currentFormatting = node.attrs.defaultTextFormatting || {};
          const currentMarks = textFormattingToMarks(currentFormatting, state.schema);
          const nextMarks = currentMarks.filter((m) => m.type !== markType);
          const nextFormatting = marksToTextFormatting(nextMarks);

          tr = tr.setNodeMarkup(pos, undefined, {
            ...node.attrs,
            defaultTextFormatting: Object.keys(nextFormatting).length > 0 ? nextFormatting : null,
          });
        }
      });

      // Only scroll into view for small selections
      const isAllSelection = 
        (from === 0 && to === state.doc.content.size) || 
        (state.selection instanceof AllSelection) ||
        (state.selection.constructor.name === 'AllSelection');

      if (isAllSelection) {
        dispatch(tr);
      } else {
        dispatch(tr.scrollIntoView());
      }
    }
    return true;
  };
}

export function toggleMark(markType: MarkType, attrs: MarkAttrs = {}): Command {
  return (state, dispatch) => {
    const { from, to, empty } = state.selection;
    const mark = markType.create(attrs);

    if (empty) {
      if (dispatch) {
        const current = state.storedMarks || state.selection.$from.marks();
        const active = markType.isInSet(current);
        const next = active
          ? current.filter((m) => m.type !== markType)
          : [...current.filter((m) => m.type !== markType), mark];
        dispatchStoredMarks(state, dispatch, next);
      }
      return true;
    }

    if (dispatch) {
      // Check if the mark is active in ANY part of the selection
      const active = isMarkActive(state, markType, attrs);
      let tr = state.tr;

      if (active) {
        tr = tr.removeMark(from, to, markType);
      } else {
        tr = tr.addMark(from, to, mark);
      }

      // Also update defaultTextFormatting for empty paragraphs in range
      state.doc.nodesBetween(from, to, (node, pos) => {
        if (node.type.name === 'paragraph' && node.textContent.length === 0) {
          const currentFormatting = node.attrs.defaultTextFormatting || {};
          const currentMarks = textFormattingToMarks(currentFormatting, state.schema);

          // If the mark is active in the overall selection, we remove it from the paragraph too.
          // Otherwise, if it's not active in the overall selection, we add it.
          const nextMarks = active
            ? currentMarks.filter((m) => m.type !== markType)
            : [...currentMarks.filter((m) => m.type !== markType), mark];

          const nextFormatting = marksToTextFormatting(nextMarks);

          tr = tr.setNodeMarkup(pos, undefined, {
            ...node.attrs,
            defaultTextFormatting: Object.keys(nextFormatting).length > 0 ? nextFormatting : null,
          });
        }
      });

      // Only scroll into view for small selections; for Select All, scrolling to the end is jarring
      const isAllSelection = 
        (from === 0 && to === state.doc.content.size) || 
        (state.selection instanceof AllSelection) ||
        (state.selection.constructor.name === 'AllSelection');

      if (isAllSelection) {
        dispatch(tr);
      } else {
        dispatch(tr.scrollIntoView());
      }
    }
    return true;
  };
}

/**
 * Check if a mark is active in the current selection
 */
export function isMarkActive(
  state: EditorState,
  markType: MarkType,
  attrs?: Record<string, unknown>
): boolean {
  const { from, to, empty } = state.selection;

  if (empty) {
    const marks = state.storedMarks || state.selection.$from.marks();
    return marks.some((mark) => {
      if (mark.type !== markType) return false;
      if (!attrs) return true;
      return Object.entries(attrs).every(([key, value]) => mark.attrs[key] === value);
    });
  }

  let hasMark = false;
  state.doc.nodesBetween(from, to, (node) => {
    if (node.isText) {
      const mark = markType.isInSet(node.marks);
      if (mark) {
        if (!attrs) {
          hasMark = true;
          return false;
        }
        const attrsMatch = Object.entries(attrs).every(([key, value]) => mark.attrs[key] === value);
        if (attrsMatch) {
          hasMark = true;
          return false;
        }
      }
    }
    return true;
  });

  return hasMark;
}

/**
 * Get the current value of a mark attribute
 */
export function getMarkAttr(state: EditorState, markType: MarkType, attr: string): unknown | null {
  const { empty, $from, from, to } = state.selection;

  if (empty) {
    const marks = state.storedMarks || $from.marks();
    for (const mark of marks) {
      if (mark.type === markType) {
        return mark.attrs[attr];
      }
    }
    return null;
  }

  let value: unknown = null;
  state.doc.nodesBetween(from, to, (node) => {
    if (node.isText && value === null) {
      const mark = markType.isInSet(node.marks);
      if (mark) {
        value = mark.attrs[attr];
        return false;
      }
    }
    return true;
  });

  return value;
}

/**
 * Convert TextFormatting to marks array (used to restore formatting on empty paragraphs)
 */
export function textFormattingToMarks(formatting: TextFormatting, schema: Schema): Mark[] {
  const marks: Mark[] = [];

  if (formatting.bold) {
    marks.push(schema.marks.bold.create());
  }
  if (formatting.italic) {
    marks.push(schema.marks.italic.create());
  }
  if (formatting.underline) {
    marks.push(
      schema.marks.underline.create({
        style: formatting.underline.style || 'single',
        color: formatting.underline.color,
      })
    );
  }
  if (formatting.strike) {
    marks.push(schema.marks.strike.create());
  }
  if (formatting.doubleStrike) {
    marks.push(schema.marks.strike.create({ double: true }));
  }
  if (formatting.color) {
    marks.push(
      schema.marks.textColor.create({
        rgb: formatting.color.rgb,
        themeColor: formatting.color.themeColor,
        themeTint: formatting.color.themeTint,
        themeShade: formatting.color.themeShade,
      })
    );
  }
  if (formatting.highlight) {
    marks.push(schema.marks.highlight.create({ color: formatting.highlight }));
  }
  if (formatting.fontSize) {
    marks.push(schema.marks.fontSize.create({ size: formatting.fontSize }));
  }
  if (formatting.fontFamily) {
    marks.push(
      schema.marks.fontFamily.create({
        ascii: formatting.fontFamily.ascii,
        hAnsi: formatting.fontFamily.hAnsi,
        asciiTheme: formatting.fontFamily.asciiTheme,
      })
    );
  }
  if (formatting.vertAlign === 'superscript') {
    marks.push(schema.marks.superscript.create());
  }
  if (formatting.vertAlign === 'subscript') {
    marks.push(schema.marks.subscript.create());
  }

  return marks;
}

/**
 * Clear all text formatting (remove all marks)
 */
export const clearFormatting: Command = (state, dispatch) => {
  const { from, to, empty } = state.selection;

  if (empty) {
    if (dispatch) {
      let tr = state.tr.setStoredMarks([]);
      tr = saveStoredMarksToParagraph(state, tr, []);
      dispatch(tr);
    }
    return true;
  }

  if (dispatch) {
    let tr = state.tr;

    state.doc.nodesBetween(from, to, (node, pos) => {
      if (node.isText && node.marks.length > 0) {
        const start = Math.max(from, pos);
        const end = Math.min(to, pos + node.nodeSize);
        for (const mark of node.marks) {
          tr = tr.removeMark(start, end, mark.type);
        }
      } else if (
        node.type.name === 'paragraph' &&
        node.textContent.length === 0 &&
        node.attrs.defaultTextFormatting
      ) {
        tr = tr.setNodeMarkup(pos, undefined, {
          ...node.attrs,
          defaultTextFormatting: null,
        });
      }
    });

    const isAllSelection = 
      (from === 0 && to === state.doc.content.size) || 
      (state.selection instanceof AllSelection) ||
      (state.selection.constructor.name === 'AllSelection');

    if (isAllSelection) {
      dispatch(tr);
    } else {
      dispatch(tr.scrollIntoView());
    }
  }

  return true;
};

/**
 * Create a command that sets a mark on the selection
 */
export function createSetMarkCommand(markType: MarkType, attrs?: Record<string, unknown>): Command {
  return setMark(markType, attrs || {});
}

/**
 * Create a command that removes a mark from the selection
 */
export function createRemoveMarkCommand(markType: MarkType): Command {
  return removeMark(markType);
}
