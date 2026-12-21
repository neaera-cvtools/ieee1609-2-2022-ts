# ieee1609-2-2022-ts

A TypeScript library that encodes and decodes the data structures of IEEE 1609.2-2022, the security standard for connected vehicle
messages, and checks their constraints.  It handles every type the standard defines, not only common ones such as signed,
encrypted and unsecured data, and certificates.  The code was generated from the ASN.1 of the standard by asn1jvm,
[Neaera Consulting's in-house ASN.1 Compiler](https://github.com/neaera-asn1-compiler).  The web tool
[PCAP Decoder](https://cvtools.neaeraconsulting.com/pcap-decoder) uses it to decode the IEEE 1609.2 layer of a WAVE Short Message
(WSM) or a PSID log record.

It handles two encodings:

- **OER** (Octet Encoding Rules), the binary encoding that IEEE 1609.2 uses.
- **JER** (JSON Encoding Rules), the same values as JSON.

## What's in it

`src/ieee16092/r2022` has one folder for each ASN.1 module of the standard.  Every module is there, including `Ieee1609Dot2` and
`Ieee1609Dot2BaseTypes`.  A folder has one file for each type in that module, and four files that cover all its types:

| File | What it holds |
|---|---|
| `index.ts` | The TypeScript types |
| `OerCodec.ts` | The OER codec of each type |
| `JerCodec.ts` | The JER codec of each type |
| `Checks.ts` | The constraint check of each type, such as the range of a number or the size of a list |

In the last three files, the codec or check of a type has the same name as the type, for example `OerCodec.Ieee1609Dot2Data`.

`bridge.ts` is a text interface for code that doesn't know the types in advance.  Its functions take the name of a type
(`Module.Type`, for example `Ieee1609Dot2.Ieee1609Dot2Data`) and a value as text, JER or OER in hex, and return a JSON object.
`src/cli.ts` is a command line tool that calls these functions.

The library needs the runtime [`asn1ts-runtime`](https://github.com/neaera-asn1-compiler/asn1ts-runtime).  The code imports the
runtime by a relative path, so clone the runtime into a folder named `asn1ts-runtime` beside this one.

## Use

### The command line

The command line tool runs without a build, with Node.js 22.6 or later.  This command decodes unsecured data:

```
$ npm run --silent codec -- decode Ieee1609Dot2.Ieee1609Dot2Data oer 038010d7f26a6723efa682dfcfb18acfbe06cf
{"ok":true,"value":"{\"protocolVersion\":3,\"content\":{\"unsecuredData\":\"D7F26A6723EFA682DFCFB18ACFBE06CF\"}}","violations":[]}
```

It prints one JSON object, `{"ok":true,"value":...}` with the value in JER, or `{"ok":false,"error":...}`.  The other commands:

- `types` lists the type names.
- `encode TYPE oer JSON` encodes a JER value as OER in hex.
- An argument that starts with `@`, such as `@data.json`, is read from that file.

### TypeScript

Import the type from `index.ts`, and its codecs and check from the other files of its module:

```ts
import { Jer, Oer, checkConstraints } from "../asn1ts-runtime/src/index.ts";
import * as Checks from "./src/ieee16092/r2022/Ieee1609Dot2/Checks.ts";
import type { Ieee1609Dot2Data } from "./src/ieee16092/r2022/Ieee1609Dot2/index.ts";
import * as JerCodec from "./src/ieee16092/r2022/Ieee1609Dot2/JerCodec.ts";
import * as OerCodec from "./src/ieee16092/r2022/Ieee1609Dot2/OerCodec.ts";

const data: Ieee1609Dot2Data = {
  protocolVersion: 3,
  content: { kind: "unsecuredData", value: Uint8Array.of(1, 2, 3, 4) },
};
console.log(Oer.encodeHex(OerCodec.Ieee1609Dot2Data, data));     // 03800401020304
console.log(Jer.encode(JerCodec.Ieee1609Dot2Data, data));        // {"protocolVersion":3,"content":{"unsecuredData":"01020304"}}
console.log(checkConstraints(Checks.Ieee1609Dot2Data, data));    // [], or a description of each violation
console.log(Oer.decodeHex(OerCodec.Ieee1609Dot2Data, "03800401020304").content.kind);    // unsecuredData
```

The functions of `bridge.ts` take and return text:

- `decode(type, encoding, hex, strict)` decodes a value in hex and returns `{"ok":true,"value":...,"violations":[...]}`, where
  the value is JER text.
- `encode(type, encoding, json, strict)` does the opposite: it encodes JER and returns the hex as the value.
- `types()` returns the names of all the types, as a JSON array.

The encoding is `oer`.  When `strict` is true, a value outside the root of an extensible constraint counts as a violation.

## Build and test

```
npm install --no-package-lock
npm test
npm run typecheck
npm run build
```

`npm run build` compiles the library into `dist`, with a copy of the runtime.  `npm pack` then makes a package of `dist`.

The tests need nothing outside this project except the runtime:

- `values.test.ts` decodes and encodes 861 values of 156 types in OER and JER, and checks their constraints.
- `types.test.ts` uses the types and codecs as in the example above, on unsecured and signed data.
- `cli.test.ts` runs the command line tool.

The values in the tests are made up, and most of their content is random.

## License

Copyright 2026 Neaera Consulting LLC.  Licensed under the [Apache License 2.0](LICENSE).  The copy of the runtime that
`npm run build` puts in `dist` has its own license, the Apache License 2.0 with the LLVM Exceptions.
