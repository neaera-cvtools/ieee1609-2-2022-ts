// Tests the generated TypeScript types and codecs directly, without bridge.ts.  It encodes unsecured and signed
// data as OER and JER, decodes them again, and checks their constraints.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Jer, Oer, checkConstraints } from "../../asn1ts-runtime/src/index.ts";
import * as Checks from "../src/ieee16092/r2022/Ieee1609Dot2/Checks.ts";
import type { Ieee1609Dot2Data } from "../src/ieee16092/r2022/Ieee1609Dot2/index.ts";
import * as JerCodec from "../src/ieee16092/r2022/Ieee1609Dot2/JerCodec.ts";
import * as OerCodec from "../src/ieee16092/r2022/Ieee1609Dot2/OerCodec.ts";

// `length` octets that count up from `first`, to stand in for a digest, a key or a signature
const octets = (length: number, first: number) => Uint8Array.from({ length }, (_, i) => first + i);

// Unsecured data that carries four octets
const UNSECURED: Ieee1609Dot2Data = {
  protocolVersion: 3,
  content: { kind: "unsecuredData", value: Uint8Array.of(1, 2, 3, 4) },
};

// Signed data that carries UNSECURED, with a made-up signer digest and signature
const SIGNED: Ieee1609Dot2Data = {
  protocolVersion: 3,
  content: {
    kind: "signedData",
    value: {
      hashId: "sha256",
      tbsData: { payload: { data: UNSECURED }, headerInfo: { psid: 32n, generationTime: 600000000000000n } },
      signer: { kind: "digest", value: octets(8, 10) },
      signature: {
        kind: "ecdsaNistP256Signature",
        value: { rSig: { kind: "x-only", value: octets(32, 20) }, sSig: octets(32, 60) },
      },
    },
  },
};

test("unsecured data is written and read", () => {
  const hex = Oer.encodeHex(OerCodec.Ieee1609Dot2Data, UNSECURED);
  assert.equal(hex.toUpperCase(), "03800401020304");
  assert.deepEqual(Oer.decodeHex(OerCodec.Ieee1609Dot2Data, hex), UNSECURED);
  const jer = Jer.encode(JerCodec.Ieee1609Dot2Data, UNSECURED);
  assert.equal(jer, '{"protocolVersion":3,"content":{"unsecuredData":"01020304"}}');
  assert.deepEqual(Jer.decode(JerCodec.Ieee1609Dot2Data, jer), UNSECURED);
});

test("signed data is written and read", () => {
  assert.deepEqual(checkConstraints(Checks.Ieee1609Dot2Data, SIGNED), []);
  const read = Oer.decodeHex(OerCodec.Ieee1609Dot2Data, Oer.encodeHex(OerCodec.Ieee1609Dot2Data, SIGNED));
  assert.deepEqual(read, SIGNED);
  assert.ok(read.content.kind === "signedData");
  assert.equal(read.content.value.tbsData.headerInfo.psid, 32n);
  assert.deepEqual(Jer.decode(JerCodec.Ieee1609Dot2Data, Jer.encode(JerCodec.Ieee1609Dot2Data, SIGNED)), SIGNED);
});

test("a value that breaks a constraint is reported", () => {
  const violations = checkConstraints(Checks.Ieee1609Dot2Data, { ...UNSECURED, protocolVersion: 4 });
  assert.equal(violations.length, 1, violations.join("\n"));
  assert.match(violations[0]!, /protocolVersion: 4/);
});

test("data that is cut short isn't read", () => {
  const hex = Oer.encodeHex(OerCodec.Ieee1609Dot2Data, SIGNED);
  assert.throws(() => Oer.decodeHex(OerCodec.Ieee1609Dot2Data, hex.substring(0, 100)));
});
