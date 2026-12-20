# ieee1609-2-2022-ts

The types and codecs of IEEE 1609.2-2022, in TypeScript.  asn1jvm, [Neaera Consulting](https://neaeraconsulting.com)'s in-house
ASN.1 compiler, generated them from the standard's ASN.1.  [`pcap-decoders`](https://github.com/neaera-cvtools/pcap-decoders) uses them
to decode the IEEE 1609.2 layer of a WSM or a PSID log record.

## What's in it

`src/ieee16092/r2022` has a folder for each ASN.1 module, including `Ieee1609Dot2` and `Ieee1609Dot2BaseTypes`.  Each folder has a
file for each type, and these:

| File | What it is |
|---|---|
| `OerCodec.ts` | OER, which IEEE 1609.2 uses |
| `JerCodec.ts` | JER, the JSON encoding |
| `Checks.ts` | The constraints of the types |

`bridge.ts` reaches any type by name, with values as JER text and hex.  `src/cli.ts` runs it from the command line.

The codecs need [`asn1ts-runtime`](https://github.com/neaera-asn1-compiler/asn1ts-runtime).  They import it by a relative path, so clone it
into a folder named `asn1ts-runtime`, next to this one.

## Use

This needs no build.  With Node.js 22.6 or later:

```
$ npm run --silent codec -- decode Ieee1609Dot2.Ieee1609Dot2Data oer 038010d7f26a6723efa682dfcfb18acfbe06cf
{"ok":true,"value":"{\"protocolVersion\":3,\"content\":{\"unsecuredData\":\"D7F26A6723EFA682DFCFB18ACFBE06CF\"}}","violations":[]}
```

`types` lists the type names.  `encode TYPE ENCODING JSON` does the opposite of `decode`.  The encoding is `oer`.

In TypeScript, each module has its types in `index.ts`, and the codecs and checks of a type have its name:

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

## Build and test

```
npm install --no-package-lock
npm test
npm run typecheck
npm run build
```

`build` makes `dist`, with the runtime in it.  `npm pack` makes `dist` into a package.

The tests need nothing from outside the project but the runtime:

- `values.test.ts` reads and writes 861 values of 156 types in OER and JER, and checks their constraints.
- `types.test.ts` uses the types and codecs as above, and `cli.test.ts` the command line.

The values are made up, and most of what is in them is random.

## License

Copyright 2026 Neaera Consulting LLC.  Licensed under the [Apache License 2.0](LICENSE).  The runtime that `build` puts in `dist` has its own license, the
Apache License 2.0 with the LLVM Exceptions.
