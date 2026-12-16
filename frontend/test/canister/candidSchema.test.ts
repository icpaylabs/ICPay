import assert from "node:assert/strict"
import { IDL } from "@icp-sdk/core/candid"
import {
  buildDefaultFormValues,
  dateToTimestampString,
  isTimestampFieldName,
  parseMethodParams,
  serializeArgsToCandid,
  timestampToDate,
  validateCandidPrimitive,
  type CandidParamSpec,
} from "@/lib/canister/candidSchema"
import {
  classifyMethodVerb,
  discoverCreateActionForTable,
  discoverRowActions,
  extractEntityStem,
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
type Project = record { id: text; title: text };
type DeleteProjectInput = record { id: text };

service : {
  listBuckets : () -> (variant { ok: vec BucketRow; err: BucketError }) query;
  createBucket : (name: text, visibility: Visibility) -> (variant { ok; err: BucketError });
  getBucketStats : (id: text) -> (variant { ok: BucketRow; err: BucketError }) query;
  listFiles : (bucketId: text, prefix: opt text) -> (vec record { path: text; bytes: nat64 }) query;
  updateBucket : (bucketId: text, name: text, visibility: Visibility) -> (variant { ok; err: BucketError });
  deleteBucket : (bucketId: text) -> (variant { ok; err: BucketError });
  revokeApiKey : (keyId: text) -> (bool);
  uploadPayload : (key: text, data: blob, tags: vec text) -> (bool);
  listProjects : () -> (vec Project) query;
  getProject : (projectId: text) -> (opt Project) query;
  deleteProject : (input: DeleteProjectInput) -> (bool);
}
`

const methods = parseCandidMethods(SAMPLE_DID)
assert.equal(methods.length, 11)

const paramSpecsByMethod = new Map<string, CandidParamSpec[]>()
for (const m of methods) {
  paramSpecsByMethod.set(m.name, parseMethodParams(SAMPLE_DID, m.args))
}

const uploadParams = paramSpecsByMethod.get("uploadPayload")!
assert.equal(uploadParams.length, 3)
assert.equal(uploadParams[0].name, "key")
assert.equal(uploadParams[1].type.kind, "blob")
assert.equal(uploadParams[2].type.kind, "vec")

const defaults = buildDefaultFormValues(uploadParams)
const encodedDefaultArgs = serializeArgsToCandid(uploadParams, {
  ...defaults,
  key: 'hello "world"',
  data: { mode: "hex", text: "0a ff 1c" },
  tags: ["alpha", "beta"],
})
assert.ok(encodeCandidArgs(encodedDefaultArgs).length > 0)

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
        ],
      },
    ]
  )
)

const structuredList = decodeCandidStructured(encodedListBytes, SAMPLE_DID)
const tableView = extractResponseView(structuredList)
assert.ok(tableView && tableView.mode === "table")
assert.equal(tableView.badge, "ok")

assert.equal(extractEntityStem("listBuckets"), "bucket")
assert.equal(extractEntityStem("admin_list_projects"), "project")
assert.equal(extractEntityStem("getAllOrders"), "order")

const bucketActions = discoverRowActions(
  "listBuckets",
  methods,
  paramSpecsByMethod,
  tableView.rows[0]
)
const bucketActionMethods = bucketActions.map((a) => a.method)
assert.ok(bucketActionMethods.includes("getBucketStats"))
assert.ok(bucketActionMethods.includes("listFiles"))
assert.ok(bucketActionMethods.includes("updateBucket"))
assert.ok(bucketActionMethods.includes("deleteBucket"))
assert.ok(!bucketActionMethods.includes("revokeApiKey"))

const deleteBucketAction = bucketActions.find((a) => a.method === "deleteBucket")!
assert.equal(deleteBucketAction.kind, "destructive")
assert.equal(deleteBucketAction.requiresTypedConfirm, true)
assert.equal(
  deleteBucketAction.buildValues(tableView.rows[0], paramSpecsByMethod.get("deleteBucket")!)
    .bucketId,
  "b_1"
)

const projectRow = { id: "proj_42", title: "Universal Custom Canister" }
const projectActions = discoverRowActions(
  "listProjects",
  methods,
  paramSpecsByMethod,
  projectRow
)
assert.ok(projectActions.some((a) => a.method === "getProject"))
const deleteProjectAction = projectActions.find((a) => a.method === "deleteProject")!
assert.ok(deleteProjectAction)
assert.equal(deleteProjectAction.requiresTypedConfirm, true)
assert.deepEqual(
  deleteProjectAction.buildValues(projectRow, paramSpecsByMethod.get("deleteProject")!),
  { input: { id: "proj_42" } }
)

assert.equal(isTimestampFieldName("expiresAt"), true)
assert.equal(isTimestampFieldName("startsAt"), true)
assert.equal(isTimestampFieldName("created_at"), true)
assert.equal(isTimestampFieldName("deadline"), true)
assert.equal(isTimestampFieldName("format"), false)
assert.equal(isTimestampFieldName("maxUses"), false)

const nowDate = new Date("2027-01-15T12:00:00.000Z")
const nsString = dateToTimestampString(nowDate, "ns")
assert.equal(timestampToDate(nsString, "ns")?.getTime(), nowDate.getTime())
const secString = dateToTimestampString(nowDate, "s")
assert.equal(timestampToDate(secString, "s")?.getTime(), nowDate.getTime())
assert.equal(timestampToDate("0", "ns"), null)

assert.equal(validateCandidPrimitive("principal", "aaaaa-aa"), null)
assert.equal(validateCandidPrimitive("principal", "not-valid-principal"), "Invalid principal ID")
assert.equal(validateCandidPrimitive("nat8", "255"), null)
assert.equal(validateCandidPrimitive("nat8", "256"), "Must be between 0 and 255")
assert.equal(validateCandidPrimitive("nat", "-1"), "Must be a non-negative integer")
assert.equal(validateCandidPrimitive("int", "-50"), null)

assert.equal(isDestructiveMethod("deleteProject"), true)
assert.equal(isDestructiveMethod("getProject"), false)

assert.equal(classifyMethodVerb("addFileTags", "update").tag, "POST")
assert.equal(classifyMethodVerb("updateBucket", "update").tag, "PUT")
assert.equal(classifyMethodVerb("deleteBucket", "update").tag, "DEL")
assert.equal(classifyMethodVerb("listBuckets", "query").tag, "QRY")

assert.equal(discoverCreateActionForTable("listBuckets", methods)?.name, "createBucket")
assert.equal(discoverCreateActionForTable("listProjects", methods), null)

const scalarView = extractResponseView(20000n)
assert.ok(scalarView && scalarView.mode === "detail")
assert.equal(scalarView.record.value, 20000n)

const scalarVecView = extractResponseView(["alpha", "beta"])
assert.ok(scalarVecView && scalarVecView.mode === "table")
assert.deepEqual(scalarVecView.columns, ["index", "value"])
assert.equal(scalarVecView.rows.length, 2)

console.log("Universal Candid schema, validation, timestamp, and admin action tests passed!")
