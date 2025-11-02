// browser-friendly version
import { rdfParser } from "rdf-parse"
import { Store, DataFactory, Quad } from "n3"
import { Readable } from "readable-stream" // <- browser polyfill
import { extractShapeFromQuads, extractShapeInfo } from "./ShapeProcessor"

export type DCAT_AP_FEED_INFO = {
    id: string; 
    title?: string; 
    description?: string; 
    accessPoint?: string; 
    format?: string, 
    shape?: {
        name?: string, 
        shapeQuads?: Quad[] 
    } 
}

export type PIPELINE_FEED_INFO = {
    id: string; 
    title?: string; 
    endpointDescription?: string; 
    endpointURL?: string; 
    sourceShape?: {
        name?: string, 
        shapeQuads?: Quad[] 
    }
    targetShape?: {
        name?: string, 
        shapeQuads?: Quad[] 
    } 
}

const RDF_TYPE = "http://www.w3.org/1999/02/22-rdf-syntax-ns#type"
const TREE_MEMBER = "https://w3id.org/tree#member"
const AS_CREATE = "https://www.w3.org/ns/activitystreams#Create"
const DCAT_DATASET = "http://www.w3.org/ns/dcat#Dataset"
const DCAT_DISTRIBUTION = "http://www.w3.org/ns/dcat#distribution"
const DCAT_ACCESS_URL = "http://www.w3.org/ns/dcat#accessURL"
const DCT_TITLE = "http://purl.org/dc/terms/title"
const DCT_DESCRIPTION = "http://purl.org/dc/terms/description"
const DCAT_ENDPOINT_DESCRIPTION = "http://www.w3.org/ns/dcat#endpointDescription"
const DCAT_ENDPOINT_URL = "http://www.w3.org/ns/dcat#endpointURL"
const DCT_FORMAT = "http://purl.org/dc/terms/format"
const DCT_IDENTIFIER = "http://purl.org/dc/terms/identifier"
const DCAT_DATASERVICE = "http://www.w3.org/ns/dcat#DataService"

const SOURCE_SHAPE = "https://example.org/ns#sourceShape"
const TARGET_SHAPE = "https://example.org/ns#targetShape"

const { namedNode } = DataFactory

export async function loadDcatApFeeds(feedUrl: string) {
  const res = await fetch(feedUrl, {
    headers: {
      Accept: "application/trig, text/turtle, application/ld+json;q=0.9",
    },
  })
  const rawCt = res.headers.get("content-type") || "text/turtle"
  const contentType = rawCt.split(";")[0].trim() // strip "; charset=…"
  const text = await res.text()

  const quadStream = rdfParser.parse(Readable.from([text]), {
    contentType,
    baseIRI: feedUrl,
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

  // …now do your extraction here
//   return store


  const eventQuads = store.getQuads(null, namedNode(TREE_MEMBER), null, null)
  const events = eventQuads.map((q) => q.object.value)

  const feeds: Array<DCAT_AP_FEED_INFO> = []

  for (const eventId of events) {
    console.log('processing dataset', eventId)
    // only as:Create
    const isCreate =
      store.countQuads(namedNode(eventId), namedNode(RDF_TYPE), namedNode(AS_CREATE), null) > 0
    if (!isCreate) continue

    const g = namedNode(eventId)

    // dataset lives inside the named graph of the event
    const datasetQuad = store.getQuads(null, namedNode(RDF_TYPE), namedNode(DCAT_DATASET), g)[0]
    if (!datasetQuad) continue
    const dataset = datasetQuad.subject

    const title = store.getQuads(dataset, namedNode(DCT_TITLE), null, g)[0]?.object.value
    const description = store.getQuads(dataset, namedNode(DCT_DESCRIPTION), null, g)[0]?.object.value

    const dist = store.getQuads(dataset, namedNode(DCAT_DISTRIBUTION), null, g)[0]?.object
    let accessPoint: string | undefined
    let format: string | undefined

    if (dist) {
      accessPoint = store.getQuads(dist, namedNode(DCAT_ACCESS_URL), null, g)[0]?.object.value

      const fmtTerm = store.getQuads(dist, namedNode(DCT_FORMAT), null, g)[0]?.object
      if (fmtTerm) {
        if (fmtTerm.termType === "Literal") {
          format = fmtTerm.value
        } else {
          format =
            store.getQuads(fmtTerm, namedNode(DCT_IDENTIFIER), null, g)[0]?.object.value ||
            store.getQuads(fmtTerm, namedNode(DCT_TITLE), null, g)[0]?.object.value
        }
      }
    }

    // Time to extract the shape if possible

    if (!accessPoint) return;

    
    const {shape, name} = await extractShapeInfo(accessPoint)

    feeds.push({
      id: dataset.value,
      title,
      description,
      accessPoint,
      format,
      shape: {
        name,
        shapeQuads: shape,
      }
    })
  }

  return feeds

}



export async function loadPipelineFeeds(feedUrl: string): Promise<PIPELINE_FEED_INFO[]> {
  const res = await fetch(feedUrl, {
    headers: {
      Accept: "application/trig, text/turtle, application/ld+json;q=0.9",
    },
  })

  const rawCt = res.headers.get("content-type") || "text/turtle"
  const contentType = rawCt.split(";")[0].trim() // strip "; charset=…"
  const text = await res.text()

  const quadStream = rdfParser.parse(Readable.from([text]), {
    contentType,
    baseIRI: feedUrl,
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

  const eventQuads = store.getQuads(null, namedNode(TREE_MEMBER), null, null)
  const events = eventQuads.map((q) => q.object.value)

  const feeds: Array<PIPELINE_FEED_INFO> = []

  for (const eventId of events) {
    console.log('processing pipeline', eventId)
    // only as:Create
    const isCreate =
      store.countQuads(namedNode(eventId), namedNode(RDF_TYPE), namedNode(AS_CREATE), null) > 0

    if (!isCreate) continue

    const g = namedNode(eventId)

    // dataset lives inside the named graph of the event
    const pipelineQuads = store.getQuads(null, namedNode(RDF_TYPE), namedNode(DCAT_DATASERVICE), g)[0]
    if (!pipelineQuads) continue
    const pipeline = pipelineQuads.subject

    const title = store.getQuads(pipeline, namedNode(DCT_TITLE), null, g)[0]?.object.value
    const endpointDescription = store.getQuads(pipeline, namedNode(DCAT_ENDPOINT_DESCRIPTION), null, g)[0]?.object.value

    const endpointURL = store.getQuads(pipeline, namedNode(DCAT_ENDPOINT_URL), null, g)[0]?.object.value

    const sourceShapeTerms = store.getQuads(pipeline, namedNode(SOURCE_SHAPE), null, g).map(q => q.object)
    const targetShapeTerms = store.getQuads(pipeline, namedNode(TARGET_SHAPE), null, g).map(q => q.object)

    const sourceShape = await extractShapeFromQuads(store, new Set(sourceShapeTerms))
    const targetShape = await extractShapeFromQuads(store, new Set(targetShapeTerms))

    feeds.push({
      id: pipeline.value,
      title,
      endpointDescription,
      endpointURL,
      sourceShape,
      targetShape
    })
  }

  return feeds


}




