// Loaded right after <body> opens: the theme is set before the page first draws,
// and the rest of the page is filled in once the document has loaded.
{
  // ---------------------------------------------------------------- theme
  // The site's header switch owns the theme: it sets data-theme on <html> and
  // remembers the choice. Without a choice, follow the device.
  const root = document.documentElement;
  const body = document.body;
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');

  const applyTheme = () => {
    const chosen = root.dataset.theme;
    const theme = chosen === 'light' || chosen === 'dark' ? chosen : darkQuery.matches ? 'dark' : 'light';
    body.className = theme;
    root.style.colorScheme = theme;
  };

  applyTheme();
  darkQuery.addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // -------------------------------------------------------------- helpers
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // escape, then turn `backticks` into inline code
  const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const plain = (s) => s.replace(/`/g, '');

  // ---------------------------------------------------------------- data
  // Ranges chart. Levels: memory 0-25, transport 25-50, domain 50-75, behavior 75-100.
  // [name, segments [start %, end %, 'o' own types | 'l' libraries], note]
  const languages = [
    ['WebAssembly', [[0, 9, 'o']], 'four value types: `i32`, `i64`, `f32`, `f64`'],
    ['C', [[0, 22, 'o']], 'structs name a layout, `typedef` makes only an alias, and enums are ints'],
    ['Go', [[3, 35, 'o']], '`type UserID string` is a distinct type, and struct tags map fields to JSON'],
    ['Clojure', [[27, 41, 'o'], [41, 66, 'l']], 'plain EDN data, with runtime contracts from spec, Malli, or Schema'],
    ['JavaScript, Python, Lua', [[27, 43, 'o'], [43, 63, 'l']], 'values already have the shape of JSON, and Zod or Pydantic add domain checks'],
    ['TypeScript', [[27, 52, 'o'], [52, 84, 'l']], 'structural shapes and branded types, with runtime checks from io-ts or Zod and typed effects from Effect-TS'],
    ['Ada', [[0, 62, 'o']], 'representation clauses can set a wire layout, and range types and predicates reach domain'],
    ['OCaml, F#', [[18, 25, 'o'], [25, 50, 'l'], [50, 64, 'o']], 'wire formats from ppx or type providers, plus algebraic types and F# units of measure'],
    ['Haskell', [[18, 25, 'o'], [25, 50, 'l'], [50, 84, 'o']], 'aeson for the wire, plus newtypes, algebraic types, `IO` in the type, and Linear Haskell'],
    ['Swift', [[4, 82, 'o']], 'the compiler generates `Codable`, plus enums with payloads, failable inits, `~Copyable`, `async`, and typed `throws`'],
    ['Rust', [[0, 25, 'o'], [25, 50, 'l'], [50, 88, 'o']], 'layout control, serde for the wire, newtypes, enums, and ownership as affine types (each value used at most once)'],
    ['Koka, Unison', [[50, 60, 'o'], [75, 92, 'o']], 'algebraic types, then effect types in the signature of every function'],
    ['Idris, Agda, Lean', [[50, 100, 'o']], 'dependent types (types that contain values), so a type can carry a proof or a protocol'],
  ];

  const formats = [
    ["Cap'n Proto, FlatBuffers, Arrow", [[9, 36, 'o']], 'memory layouts sent as they are'],
    ['Protocol Buffers', [[15, 41, 'o'], [41, 51, 'l']], '`int32`, `sint64`, and `fixed64` are memory choices, and protovalidate adds field rules'],
    ['JSON Schema', [[27, 52, 'o']], 'shape, plus `minimum`, `pattern`, and `enum`, but it only validates and does not parse'],
    ['XSD', [[27, 55, 'o']], 'named restricted types, such as a PowerLevel from 0 to 100, but validation only'],
  ];

  // Examples: [level, [[group, [[name, note]]]]]
  const examples = [
    ['Memory', [
      ['Machine and IR', [['Assembly', 'byte, word, dword'], ['WebAssembly', '`i32`, `i64`, `f32`, `f64`'], ['LLVM IR', '`i1`, `i8`, `i64`, `ptr`']]],
      ['Languages', [['BCPL and B', 'one type: the machine word'], ['C', '`int`, `char`, `struct`, arrays, pointers'], ['Early Fortran', '`INTEGER`, `REAL`, arrays']]],
      ['Storage', [['SQL columns', '`INTEGER`, `VARCHAR(255)`'], ['Binary file headers', 'structs written to disk']]],
    ]],
    ['Transport', [
      ['Binary', [['ASN.1', '1984, still inside every TLS certificate'], ['XDR', 'Sun RPC and NFS'], ['Protocol Buffers, Thrift, Avro', ''], ['MessagePack, CBOR, BSON', '']]],
      ['Text', [['JSON, XML, YAML, TOML', ''], ['CSV', 'everything is a string'], ['EDN, S-expressions', 'Clojure and Lisp data']]],
      ['Schemas over them', [['JSON Schema, XSD', 'shape, plus constraints that reach toward domain'], ['OpenAPI, GraphQL SDL', ''], ['Smithy, TypeSpec', '']]],
    ]],
    ['Domain', [
      ['Runtime contracts', [['Clojure spec, Malli, Plumatic Schema', ''], ['io-ts, Zod, Effect Schema, Valibot, ArkType', 'TypeScript'], ['Pydantic', 'Python'], ['Racket contracts', ''], ['Eiffel design by contract', '`require`, `ensure`, `invariant`']]],
      ['Static types', [['Pascal subranges, Ada range types', '`0 .. 100`'], ['Nim range types', '`range[0..100]`'], ['Ada 2012 predicates and contracts', '`Static_Predicate`, `Dynamic_Predicate`, `Pre`, `Post`'], ['Newtypes with smart constructors', 'Haskell, Rust, Swift wrapper structs, Kotlin value classes, Scala opaque types'], ['Branded types', 'TypeScript'], ['Units of measure', 'F#']]],
      ['Refinement and proof', [['Liquid Haskell, Scala refined and Iron', ''], ['SPARK', 'proves Ada contracts before the program runs'], ['F*, Idris, Agda, Lean', '']]],
      ['Config languages', [['CUE', '`int & >=0 & <=100`'], ['Pkl', '`Int(isBetween(0, 100))`']]],
      ['Databases', [['PostgreSQL `CREATE DOMAIN`', 'plus `CHECK` constraints']]],
    ]],
    ['Behavior', [
      ['Typestate', [['Rust builders and typestate crates', '`Connection<Open>` has `send()`, `Connection<Closed>` does not'], ['Phantom types', 'Haskell, Scala, TypeScript']]],
      ['Linear and affine types', [['Rust ownership', 'you cannot use a moved value again'], ['Swift noncopyable types', '`~Copyable`, `consuming`, `borrowing`'], ['Linear Haskell', ''], ['Idris 2 quantities', 'used 0, 1 or many times']]],
      ['Session types', [['Links', ''], ['Scribble', 'multiparty protocols'], ['Rust session-types crate', 'send an Int, receive a Bool, close']]],
      ['Effect types', [['Koka, Unison abilities', ''], ['Effect-TS', '`Effect<A, E, R>`'], ['Haskell `IO`', ''], ['Swift `async`, `throws(E)`, `Sendable`', 'effects and isolation in the signature'], ['Java checked exceptions', 'an early, narrow form']]],
    ]],
  ];

  // Who enforces a domain rule: [row, compile-time enforcer, runtime enforcer, examples]
  // An enforcer is [label, chip state]
  const LANGUAGE = ['language', 'on'];
  const YOUR_CODE = ['your code', 'half'];
  const LIBRARY = ['library', 'half'];
  const CHECKER = ['checker', 'on'];
  const NONE = ['none', 'none'];
  const enforcement = [
    ['The language, at compile time and at runtime', LANGUAGE, LANGUAGE, 'Ada range types and 2012 predicates (SPARK proves the rest), Nim `range[0..100]`, Pascal subranges'],
    ['The language gives identity, you write the check', LANGUAGE, YOUR_CODE, 'newtypes with smart constructors in Rust and Haskell, Swift structs with a failable `init?`, Kotlin value classes with `init { require(...) }`, Scala opaque types'],
    ['A library bridges compiler and runtime', LIBRARY, LIBRARY, 'io-ts derives the static type from its runtime codec. Iron checks literals at compile time and uses `refineEither` at runtime. Pydantic reads type hints at runtime.'],
    ['The language, at runtime only', NONE, LANGUAGE, 'Eiffel contracts, which a separate tool, AutoProof, can prove. CUE and Pkl, which check types and values together when they evaluate a configuration.'],
    ['A library, at runtime only', NONE, LIBRARY, 'Clojure spec, Malli'],
    ['Compile time only', CHECKER, NONE, 'Liquid Haskell, TypeScript branded types. The compiler erases both, so incoming data needs a separate check.'],
  ];

  // Where one level ends and the next begins: [title, text]
  const notes = [
    ['One question for the whole axis', 'Each level answers one question: what does the type promise? The answers are a layout, a wire form, a meaning, and a way of use. C stops at the first answer. `typedef int hero_id;` is still an `int`, so a villain id fits where only a hero id belongs.'],
    ['Transport has bytes of its own', 'A wire format is a second representation, separate from memory. It sets the varints, the field tags, the byte order, or the UTF-8 text. Both ends must agree on it, whatever each side does in memory. In dynamic languages the line is less clear, because a JavaScript object already looks like JSON.'],
    ['Some standards merge transport with memory', "Cap'n Proto, FlatBuffers, SBE, and Apache Arrow use the memory layout as the wire layout, so a reader decodes nothing. The `double` and `fixed64` types of Protobuf already send the memory bytes after a tag. At the other edge, the logical types of Avro and the `format` and `pattern` keywords of JSON Schema reach into domain."],
    ['A parse step moves data into domain', 'Data arrives in transport form. It becomes a domain value only when a parser checks it and returns a stronger type. Code that stays on the left also has names: stringly typed code (strings for everything) and primitive obsession (plain numbers and strings in place of domain types).'],
    ['Domain types control states, behavior types control transitions', 'Domain types make illegal states unrepresentable. Behavior types make illegal transitions fail to compile. In a domain type, the mask of a hero is a value that you check at runtime. With typestate (a type that records the current state), a call to `unmask()` on a hero who is already unmasked is a compile error.'],
  ];

  // -------------------------------------------------------------- render
  // Own-type bars share one gradient pinned to the scale, so a bar's colour shows where it sits.
  const segment = ([a, b, kind]) => kind === 'l'
    ? `<span data-lib style="left:${a}%;width:${b - a}%"></span>`
    : `<span style="left:${a}%;width:${b - a}%;background-size:${10000 / (b - a)}% 100%;background-position:${b - a >= 100 ? 0 : (a * 100) / (100 - (b - a))}% 0"></span>`;

  const rangeList = (list) => `<dl>${list.map(([name, segments, note]) =>
    `<dt>${esc(name)}</dt><dd><div role="img" aria-label="${esc(name)}: ${esc(plain(note))}">${segments.map(segment).join('')}</div><p>${md(note)}</p></dd>`
  ).join('')}</dl>`;

  const exampleColumn = ([level, groups]) => `<article><h3>${esc(level)}</h3>${groups.map(([group, items]) =>
    `<h4>${esc(group)}</h4><ul>${items.map(([name, note]) =>
      `<li>${md(name)}${note ? ` <span>· ${md(note)}</span>` : ''}</li>`
    ).join('')}</ul>`
  ).join('')}</article>`;

  const chip = (phase, [who, state]) => `<li data-s="${state}">${phase}: ${who}</li>`;
  const enforcementRow = ([title, compile, runtime, text]) =>
    `<article><h3>${esc(title)}</h3><ul>${chip('compile time', compile)}${chip('runtime', runtime)}</ul><p>${md(text)}</p></article>`;

  const render = () => {
    document.getElementById('chart').innerHTML =
      '<p class="sides"><span>inside the computer</span><span>outside world</span></p>' +
      '<ol aria-hidden="true"><li>memory</li><li>transport</li><li>domain</li><li>behavior</li></ol>' +
      '<h3>Languages</h3>' + rangeList(languages) +
      '<h3>Schema formats</h3>' + rangeList(formats);
    document.getElementById('cols').innerHTML = examples.map(exampleColumn).join('');
    document.getElementById('enf').innerHTML = enforcement.map(enforcementRow).join('');
    document.querySelector('#notes ul').innerHTML = notes.map(([title, text]) =>
      `<li><strong>${esc(title)}.</strong> ${md(text)}</li>`
    ).join('');

  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
}
