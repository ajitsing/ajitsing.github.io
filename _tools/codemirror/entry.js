// Source for assets/js/vendor/codemirror-json.min.js. Rebuild with:
//   cd _tools/codemirror && npm install && npm run build
import { EditorState, StateField, StateEffect, RangeSet, Prec } from '@codemirror/state';
import {
  EditorView, Decoration, GutterMarker, keymap, lineNumbers, gutterLineClass,
  highlightActiveLine, highlightActiveLineGutter, highlightSpecialChars,
  drawSelection, placeholder
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { search, searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { syntaxHighlighting, HighlightStyle, bracketMatching, indentOnInput } from '@codemirror/language';
import { json } from '@codemirror/lang-json';
import { tags as t } from '@lezer/highlight';

const setError = StateEffect.define();

const errorLine = Decoration.line({ class: 'cm-jv-error-line' });
const errorChar = Decoration.mark({ class: 'cm-jv-error-char' });

class ErrorGutterMarker extends GutterMarker {
  constructor() {
    super();
    this.elementClass = 'cm-jv-error-gutter';
  }
}
const errorGutterMarker = new ErrorGutterMarker();

const errorField = StateField.define({
  create: () => null,
  update(value, tr) {
    let set = false;
    for (const e of tr.effects) {
      if (e.is(setError)) {
        set = true;
        const pos = e.value;
        if (pos == null || pos < 0) {
          value = null;
        } else {
          const p = Math.min(pos, tr.state.doc.length);
          const line = tr.state.doc.lineAt(p);
          value = { pos: p, lineFrom: line.from, lineTo: line.to };
        }
      }
    }
    if (value && tr.docChanged && !set) value = null;
    return value;
  },
  provide: (f) => [
    EditorView.decorations.from(f, (v) => {
      if (!v) return Decoration.none;
      const ranges = [errorLine.range(v.lineFrom)];
      if (v.pos < v.lineTo) ranges.push(errorChar.range(v.pos, v.pos + 1));
      return Decoration.set(ranges, true);
    }),
    gutterLineClass.from(f, (v) => (v ? RangeSet.of([errorGutterMarker.range(v.lineFrom)]) : RangeSet.empty))
  ]
});

const highlightStyle = HighlightStyle.define([
  { tag: t.propertyName, class: 'jk' },
  { tag: t.string, class: 'js' },
  { tag: t.number, class: 'jnum' },
  { tag: t.bool, class: 'jb' },
  { tag: t.null, class: 'jn' },
  { tag: [t.separator, t.brace, t.squareBracket, t.punctuation], class: 'jp' },
  { tag: t.invalid, class: 'jx' }
]);

function create(parent, opts) {
  opts = opts || {};

  const extensions = [
    lineNumbers(),
    highlightActiveLineGutter(),
    highlightSpecialChars(),
    history(),
    drawSelection(),
    indentOnInput(),
    bracketMatching(),
    highlightActiveLine(),
    highlightSelectionMatches(),
    search({ top: true }),
    json(),
    syntaxHighlighting(highlightStyle),
    errorField,
    EditorState.tabSize.of(2),
    Prec.highest(keymap.of([
      { key: 'Mod-Enter', run: () => { if (opts.onSubmit) opts.onSubmit(); return true; } }
    ])),
    keymap.of([...defaultKeymap, ...historyKeymap, ...searchKeymap, indentWithTab]),
    EditorView.contentAttributes.of({
      'aria-label': opts.ariaLabel || 'JSON input',
      spellcheck: 'false',
      autocorrect: 'off',
      autocapitalize: 'off'
    }),
    EditorView.domEventHandlers({
      drop(e) {
        return !!(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length);
      }
    }),
    EditorView.updateListener.of((u) => {
      if (u.docChanged && opts.onChange) {
        opts.onChange({ paste: u.transactions.some((tr) => tr.isUserEvent('input.paste')) });
      }
    })
  ];
  if (opts.lineWrapping) extensions.push(EditorView.lineWrapping);
  if (opts.placeholder) extensions.push(placeholder(opts.placeholder));

  const view = new EditorView({
    parent,
    state: EditorState.create({ doc: opts.doc || '', extensions })
  });

  let cachedDoc = null;
  let cachedText = '';

  return {
    view,
    getText() {
      const doc = view.state.doc;
      if (doc !== cachedDoc) {
        cachedDoc = doc;
        cachedText = doc.toString();
      }
      return cachedText;
    },
    // Fresh state: drops undo history so a replaced 30 MB document can be freed.
    setText(text) {
      view.setState(EditorState.create({ doc: text, extensions }));
      cachedDoc = view.state.doc;
      cachedText = text;
      if (opts.onChange) opts.onChange({ paste: false, load: true });
    },
    // Undoable whole-document replace that keeps the scroll position.
    replaceAll(text) {
      const top = view.scrollDOM.scrollTop;
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
      view.scrollDOM.scrollTop = top;
    },
    length: () => view.state.doc.length,
    lineCount: () => view.state.doc.lines,
    setError(pos) {
      const effects = [setError.of(pos)];
      if (pos != null && pos >= 0) {
        effects.push(EditorView.scrollIntoView(Math.min(pos, view.state.doc.length), { y: 'center' }));
      }
      view.dispatch({ effects });
    },
    selectAt(pos) {
      const len = view.state.doc.length;
      const p = Math.max(0, Math.min(pos, len));
      view.dispatch({
        selection: { anchor: p, head: Math.min(p + 1, len) },
        effects: EditorView.scrollIntoView(p, { y: 'center' })
      });
      view.focus();
    },
    focus: () => view.focus()
  };
}

window.JVEditor = { create };
