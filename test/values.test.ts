import * as bridge from "../src/ieee16092/r2022/bridge.ts";
import { testVectors } from "./vectors.ts";

testVectors(bridge, "made-up values of the types of every module", "./values-oer.tsv", "oer", 150);
