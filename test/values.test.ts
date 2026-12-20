// Tests the codec on made-up values of every type, from values-oer.tsv, in OER.  See vectors.ts for the file
// format.
import * as bridge from "../src/ieee16092/r2022/bridge.ts";
import { testVectors } from "./vectors.ts";

testVectors(bridge, "made-up values of every type", "./values-oer.tsv", "oer", 150);
