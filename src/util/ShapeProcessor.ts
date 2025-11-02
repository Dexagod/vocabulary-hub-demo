import { Store, DataFactory, Quad, type Term } from "n3"
import { rdfParser } from "rdf-parse"
import { Readable } from "readable-stream" // <- browser polyfill

const SH = "http://www.w3.org/ns/shacl#"
const TREE_SHAPE = "https://w3id.org/tree#shape"
const SDS_SHAPE = "https://w3id.org/sds#shape"
const RDF_TYPE = "http://www.w3.org/1999/02/22-rdf-syntax-ns#type"
const SH_NODE_SHAPE = SH + "NodeShape"
const SH_TARGET_CLASS = SH + "targetClass"

const { namedNode } = DataFactory

/**
 * This is a heuristic implementation just following all predicates that start with SHACL.
 * Please do not use this in something important! :)
 */
export async function extractShapeInfo(pageURL: string): Promise<{shape: Quad[], name: string | undefined}> {
  const res = await fetch(pageURL);
  const rawCt = res.headers.get("content-type") || "text/turtle"
  const contentType = rawCt.split(";")[0].trim() // strip "; charset=…"
  const text = await res.text()

  const quadStream = rdfParser.parse(Readable.from([text]), {
    contentType,
    baseIRI: pageURL,
  })

  const store = new Store()

  // THIS is the important part: wait for the stream to finish
  await new Promise<void>((resolve, reject) => {
    store
      .import(quadStream)
      .on("end", () => resolve())
      .on("error", (err) => {
        console.error("RDF parse error:", err)
        reject(err)
      })
  })

  const roots = new Set<Term>()

  store.getQuads(null, namedNode(TREE_SHAPE), null, null).forEach((q) => roots.add(q.object))
  store.getQuads(null, namedNode(SDS_SHAPE), null, null).forEach((q) => roots.add(q.object))

  return extractShapeFromQuads(store, roots);

}

export function extractShapeFromQuads(store: Store, roots: Set<Term>) {
  // try to find name 

  const namesArray = Array.from(roots).map((r:Term) => store.getQuads(r, SH_TARGET_CLASS, null, null))
  const name = namesArray.filter(arr => arr && arr.length).map(arr => arr[0])[0].object.value
   
  
//   const name = names && names.length && names[0]

  console.log("names", namesArray, "name", name)

  const visited = new Set<Term>()
  const out: Quad[] = []

  const queue = Array.from(roots)
  while (queue.length) {
    const id = queue.shift()!
    if (visited.has(id)) continue
    visited.add(id)

    const qs = store.getQuads(id, null, null, null)
    for (const q of qs) {
      out.push(q)

      // follow only SHACL predicates to pull in their objects
      if (q.predicate.value.startsWith(SH)) {
        if (q.object.termType === "BlankNode" || q.object.termType === "NamedNode") {
          queue.push(q.object)
        }
      }
    }
  }

  return { shape: out, name: name}
}
