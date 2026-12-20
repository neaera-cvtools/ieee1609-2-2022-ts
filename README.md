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

`types` lists the type names.  `encode TYPE ENCODING JSON` does the opposite of `decode`.

```
npm install --no-package-lock
npm test
npm run typecheck
npm run build
```

`build` makes `dist`, with the runtime in it.  `npm pack` makes `dist` into a package.

## License

Copyright 2026 Neaera Consulting LLC.  Licensed under the [Apache License 2.0](LICENSE).  The runtime that `build` puts in `dist` has its own license, the
Apache License 2.0 with the LLVM Exceptions.
