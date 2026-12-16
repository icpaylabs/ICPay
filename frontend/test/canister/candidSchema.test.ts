import assert from "node:assert/strict"
import { IDL } from "@icp-sdk/core/candid"
import {
  buildDefaultFormValues,
  parseMethodParams,
  serializeArgsToCandid,
  type CandidParamSpec,
} from "@/lib/canister/candidSchema"
import {
  discoverRowActions,
  isDestructiveMethod,
} from "@/lib/canister/adminResources"
import {
  decodeCandidStructured,
  encodeCandidArgs,
  extractResponseView,
  parseCandidMethods,
} from "@/services/canister/canisterQuery"

const SAMPLE_DID = `
type Visibility = variant { public; private };
type BucketRow = record {
  id: text;
  name: text;
  sizeBytes: nat64;
  active: bool;
  visibility: Visibility;
};
type BucketError = variant { NotFound; Unauthorized };
type Widget = record { widgetId: text; title: text };

service : {
  listBuckets : () -> (variant { ok: vec BucketRow; err: BucketError }) query;
  getBucketStats : (id: text) -> (variant { ok: BucketRow; err: BucketError }) query;
  listFiles : (bucketId: text, prefix: opt text) -> (vec record { path: text; bytes: nat64 }) query;
  updateBucket : (bucketId: text, name: text, visibility: Visibility) -> (variant { ok; err: BucketError });
  deleteBucket : (bucketId: text) -> (variant { ok; err: BucketError });
  uploadPayload : (key: text, data: blob, tags: vec text) -> (bool);
  listWidgets : () -> (vec Widget) query;
  getWidget : (widgetId: text) -> (opt Widget) query;
  deleteWidget : (widgetId: text) -> (bool);
}
`

const methods = parseCandidMethods(SAMPLE_DID)
assert.equal(methods.length, 9)

const paramSpecsByMethod = new Map<string, CandidParamSpec[]>()
for (const m of methods) {
  paramSpecsByMethod.set(m.name, parseMethodParams(SAMPLE_DID, m.args))
}

const uploadParams = paramSpecsByMethod.get("uploadPayload")!
assert.equal(uploadParams.length, 3)
assert.equal(uploadParams[0].name, "key")
assert.equal(uploadParams[0].type.kind, "primitive")
assert.equal(uploadParams[1].type.kind, "blob")
assert.equal(uploadParams[2].type.kind, "vec")

const updateParams = paramSpecsByMethod.get("updateBucket")!
assert.equal(updateParams.length, 3)
assert.equal(updateParams[2].type.kind, "variant")
if (updateParams[2].type.kind === "variant") {
  assert.deepEqual(
    updateParams[2].type.cases.map((c) => c.tag),
    ["public", "private"]
  )
}

const defaults = buildDefaultFormValues(uploadParams)
const encodedDefaultArgs = serializeArgsToCandid(uploadParams, {
  ...defaults,
  key: 'hello "world"',
  data: { mode: "hex", text: "0a ff 1c" },
  tags: ["alpha", "beta"],
})
const wireArgs = encodeCandidArgs(encodedDefaultArgs)
assert.ok(wireArgs.length > 0)

const fileBlobArgs = serializeArgsToCandid(uploadParams, {
  key: "bin",
  data: { mode: "file", text: "", bytes: [0x89, 0x50, 0x4e, 0x47], fileName: "icon.png" },
  tags: [],
})
const wireFileArgs = encodeCandidArgs(fileBlobArgs)
assert.ok(wireFileArgs.length > 0)

const BucketRowIDL = IDL.Record({
  id: IDL.Text,
  name: IDL.Text,
  sizeBytes: IDL.Nat64,
  active: IDL.Bool,
  visibility: IDL.Variant({ public: IDL.Null, private: IDL.Null }),
})
const ListBucketsResIDL = IDL.Variant({
  ok: IDL.Vec(BucketRowIDL),
  err: IDL.Variant({ NotFound: IDL.Null, Unauthorized: IDL.Null }),
})
const encodedListBytes = new Uint8Array(
  IDL.encode(
    [ListBucketsResIDL],
    [
      {
        ok: [
          {
            id: "b_1",
            name: "assets",
            sizeBytes: 1024n,
            active: true,
            visibility: { public: null },
          },
          {
            id: "b_2",
            name: "logs",
            sizeBytes: 256n,
            active: false,
            visibility: { private: null },
          },
        ],
      },
    ]
  )
)

const structuredList = decodeCandidStructured(encodedListBytes, SAMPLE_DID)
const tableView = extractResponseView(structuredList)
assert.ok(tableView && tableView.mode === "table")
assert.equal(tableView.badge, "ok")
assert.equal(tableView.rows.length, 2)
assert.equal(tableView.rows[0].id, "b_1")
assert.equal(tableView.rows[0].sizeBytes, 1024n)

const singleBytes = new Uint8Array(
  IDL.encode(
    [BucketRowIDL],
    [
      {
        id: "b_solo",
        name: "solo",
        sizeBytes: 512n,
        active: true,
        visibility: { public: null },
      },
    ]
  )
)
const structuredDetail = decodeCandidStructured(singleBytes, SAMPLE_DID)
const detailView = extractResponseView(structuredDetail)
assert.ok(detailView && detailView.mode === "detail")
assert.equal(detailView.record.name, "solo")

const bucketActions = discoverRowActions(
  "listBuckets",
  methods,
  paramSpecsByMethod,
  tableView.rows[0]
)
assert.deepEqual(
  bucketActions.map((a) => a.method),
  ["getBucketStats", "listFiles", "updateBucket", "deleteBucket"]
)
const deleteBucketAction = bucketActions.find((a) => a.method === "deleteBucket")!
assert.equal(deleteBucketAction.kind, "destructive")
assert.equal(deleteBucketAction.requiresTypedConfirm, true)
assert.deepEqual(
  deleteBucketAction.buildValues(tableView.rows[0], paramSpecsByMethod.get("deleteBucket")!),
  { bucketId: "b_1" }
)

const widgetRow = { widgetId: "w_99", title: "Alpha" }
const widgetActions = discoverRowActions(
  "listWidgets",
  methods,
  paramSpecsByMethod,
  widgetRow
)
assert.ok(widgetActions.some((a) => a.method === "getWidget"))
assert.ok(
  widgetActions.some(
    (a) => a.method === "deleteWidget" && a.requiresTypedConfirm === true
  )
)

assert.equal(isDestructiveMethod("deleteBucket"), true)
assert.equal(isDestructiveMethod("revokeApiKey"), true)
assert.equal(isDestructiveMethod("getBucketStats"), false)

console.log("candidSchema + adminResources + structured decode tests passed!")
