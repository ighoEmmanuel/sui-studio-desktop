// Sui Move Language Definition for Monaco Editor

export const registerMoveLanguage = (monaco) => {
  // Register the Move language
  monaco.languages.register({ id: 'move' });

  // Define Move language tokens
  monaco.languages.setMonarchTokensProvider('move', {
    defaultToken: '',
    tokenPostfix: '.move',

    keywords: [
      'module', 'script', 'use', 'as', 'public', 'fun', 'struct', 'has',
      'let', 'mut', 'const', 'if', 'else', 'while', 'loop', 'return',
      'break', 'continue', 'abort', 'assert', 'move', 'copy', 'native',
      'friend', 'entry', 'acquires', 'phantom', 'spec', 'invariant',
      'ensures', 'requires', 'aborts_if', 'pragma', 'include', 'apply'
    ],

    typeKeywords: [
      'bool', 'u8', 'u16', 'u32', 'u64', 'u128', 'u256', 'address',
      'signer', 'vector', 'Self', 'UID', 'ID', 'TxContext', 'String'
    ],

    operators: [
      '=', '>', '<', '!', '~', '?', ':', '==', '<=', '>=', '!=',
      '&&', '||', '++', '--', '+', '-', '*', '/', '&', '|', '^', '%',
      '<<', '>>', '>>>', '+=', '-=', '*=', '/=', '&=', '|=', '^=',
      '%=', '<<=', '>>=', '>>>='
    ],

    symbols: /[=><!~?:&|+\-*\/\^%]+/,

    escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,

    tokenizer: {
      root: [
        [/[a-z_$][\w$]*/, {
          cases: {
            '@typeKeywords': 'type.move',
            '@keywords': 'keyword.move',
            '@default': 'identifier.move'
          }
        }],
        [/[A-Z][\w\$]*/, 'type.identifier.move'],
        { include: '@whitespace' },
        [/[{}()\[\]]/, '@brackets'],
        [/[<>](?!@symbols)/, '@brackets'],
        [/@symbols/, {
          cases: {
            '@operators': 'operator.move',
            '@default': ''
          }
        }],
        [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float.move'],
        [/0[xX][0-9a-fA-F]+/, 'number.hex.move'],
        [/\d+/, 'number.move'],
        [/[;,.]/, 'delimiter.move'],
        [/"([^"\\]|\\.)*$/, 'string.invalid.move'],
        [/"/, { token: 'string.quote.move', bracket: '@open', next: '@string' }],
        [/'[^\\']'/, 'string.move'],
        [/(')(@escapes)(')/, ['string.move', 'string.escape.move', 'string.move']],
        [/'/, 'string.invalid.move']
      ],

      comment: [
        [/[^\/*]+/, 'comment.move'],
        [/\/\*/, 'comment.move', '@push'],
        ["\\*/", 'comment.move', '@pop'],
        [/[\/*]/, 'comment.move']
      ],

      string: [
        [/[^\\"]+/, 'string.move'],
        [/@escapes/, 'string.escape.move'],
        [/\\./, 'string.escape.invalid.move'],
        [/"/, { token: 'string.quote.move', bracket: '@close', next: '@pop' }]
      ],

      whitespace: [
        [/[ \t\r\n]+/, 'white'],
        [/\/\*/, 'comment.move', '@comment'],
        [/\/\/.*$/, 'comment.move'],
      ],
    },
  });

  monaco.languages.setLanguageConfiguration('move', {
    comments: { lineComment: '//', blockComment: ['/*', '*/'] },
    brackets: [['{','}'],['[',']'],['(',')']],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"', notIn: ['string'] },
      { open: "'", close: "'", notIn: ['string','comment'] }
    ],
    surroundingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"' },
      { open: "'", close: "'" }
    ],
    folding: {
      markers: {
        start: /^\\s*\/\/\\s*#?region\b/,
        end: /^\\s*\/\/\\s*#?endregion\b/
      }
    }
  });

  monaco.languages.registerCompletionItemProvider('move', {
    provideCompletionItems: (model, position) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn
      };

      const suggestions = [
        ...['module','script','use','public','fun','struct','has','entry','native'].map(k => ({
          label: k, kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: k, range, documentation: `Move keyword: ${k}`
        })),
        ...['if','else','while','loop','return','break','continue','abort'].map(k => ({
          label: k, kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: k, range, documentation: `Control flow: ${k}`
        })),
        ...['bool','u8','u64','u128','u256','address','signer','vector'].map(t => ({
          label: t, kind: monaco.languages.CompletionItemKind.TypeParameter,
          insertText: t, range, documentation: `Primitive type: ${t}`
        })),
        { label: 'UID', kind: monaco.languages.CompletionItemKind.Class, insertText: 'UID', range, documentation: 'Unique identifier for Sui objects' },
        { label: 'TxContext', kind: monaco.languages.CompletionItemKind.Class, insertText: 'TxContext', range, documentation: 'Transaction context containing sender and other tx info' },
        { label: 'use sui::object', kind: monaco.languages.CompletionItemKind.Module, insertText: 'use sui::object::{Self, UID};', range, documentation: 'Import Sui object module' },
        { label: 'use sui::transfer', kind: monaco.languages.CompletionItemKind.Module, insertText: 'use sui::transfer;', range, documentation: 'Import Sui transfer module' },
        { label: 'use sui::tx_context', kind: monaco.languages.CompletionItemKind.Module, insertText: 'use sui::tx_context::{Self, TxContext};', range, documentation: 'Import Sui transaction context' }
      ];

      return { suggestions };
    }
  });

  monaco.languages.registerHoverProvider('move', {
    provideHover: (model, position) => {
      const word = model.getWordAtPosition(position);
      if (!word) return null;

      const hoverDocs = {
        'module': '**module** - Defines a Move module',
        'struct': '**struct** - Defines a data structure',
        'fun': '**fun** - Defines a function',
        'public': '**public** - Makes function/struct visible',
        'entry': '**entry** - Marks function as entry',
        'UID': '**UID** - Unique identifier for Sui objects',
        'TxContext': '**TxContext** - Transaction context',
      };

      const doc = hoverDocs[word.word];
      if (doc) {
        return {
          range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn),
          contents: [{ value: doc }]
        };
      }
      return null;
    }
  });

  monaco.languages.registerDocumentSymbolProvider('move', {
    provideDocumentSymbols: (model) => {
      const symbols = [];
      const lines = model.getValue().split('\n');

      lines.forEach((line, index) => {
        const moduleMatch = line.match(/module\s+(\w+::[\w]+)/);
        if (moduleMatch) symbols.push({
          name: moduleMatch[1],
          kind: monaco.languages.SymbolKind.Module,
          range: new monaco.Range(index+1,1,index+1,line.length),
          selectionRange: new monaco.Range(index+1,1,index+1,line.length)
        });

        const structMatch = line.match(/struct\s+(\w+)/);
        if (structMatch) symbols.push({
          name: structMatch[1],
          kind: monaco.languages.SymbolKind.Struct,
          range: new monaco.Range(index+1,1,index+1,line.length),
          selectionRange: new monaco.Range(index+1,1,index+1,line.length)
        });

        const funMatch = line.match(/fun\s+(\w+)/);
        if (funMatch) symbols.push({
          name: funMatch[1],
          kind: monaco.languages.SymbolKind.Function,
          range: new monaco.Range(index+1,1,index+1,line.length),
          selectionRange: new monaco.Range(index+1,1,index+1,line.length)
        });
      });

      return symbols;
    }
  });
};
