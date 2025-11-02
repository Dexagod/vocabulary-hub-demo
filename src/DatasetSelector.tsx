import type { Quad } from "n3"
import React from "react"

const DIRECT_PIPELINE_IMAGE = "ghcr.io/dexagod/ldes-to-graphstore-pipeline:latest"
const OXIGRAPH_STORE_URL = "http://localhost:7878/store?default"

export type DCAT_AP_FEED_INFO = {
  id: string
  title: string
  description?: string
  accessPoint: string
  format?: string
  shape?: {
    name?: string
    shapeQuads?: Quad[] // keep generic
  }
}

export type PIPELINE_FEED_INFO = {
  id: string
  title: string
  endpointDescription?: string
  endpointURL: string
  sourceShape?: {
    name?: string
    shapeQuads?: Quad[]
  }
  targetShape?: {
    name?: string
    shapeQuads?: Quad[]
  }
}

export type PipelineEntry = {
    name: string
    pipelineImage: string
    source: string
    graphStore: string
}

export function DatasetSelector(props: {
  dcatFeeds: DCAT_AP_FEED_INFO[]
  pipelines: PIPELINE_FEED_INFO[]
}) {
  const { dcatFeeds, pipelines } = props

  // 1. collect all shape names in the system
  const shapeSet = new Set<string>()
  dcatFeeds.forEach((f) => {
    if (f.shape?.name) shapeSet.add(f.shape.name)
  })
  pipelines.forEach((p) => {
    if (p.sourceShape?.name) shapeSet.add(p.sourceShape.name)
    if (p.targetShape?.name) shapeSet.add(p.targetShape.name)
  })

  // 2. index feeds by their own shape
  const feedsByShape: Record<string, DCAT_AP_FEED_INFO[]> = {}
  dcatFeeds.forEach((f) => {
    const s = f.shape?.name
    if (!s) return
    if (!feedsByShape[s]) feedsByShape[s] = []
    feedsByShape[s].push(f)
  })

//   // 3. index pipelines: for each target shape, which source shapes can become it
//   const convertibleTo: Record<string, string[]> = {}
//   pipelines.forEach((p) => {
//     const src = p.sourceShape?.name
//     const tgt = p.targetShape?.name
//     if (!src || !tgt) return
//     if (!convertibleTo[tgt]) convertibleTo[tgt] = []
//     if (!convertibleTo[tgt].includes(src)) convertibleTo[tgt].push(src)
//   })
// 3. index pipelines: for each target shape, which source shapes can become it
  type ConvertibleEntry = {
  fromShape: string
  pipelineId: string
  pipelineTitle?: string
  pipelineFeed: PIPELINE_FEED_INFO,
  }

  const convertibleTo: Record<string, ConvertibleEntry[]> = {}

  pipelines.forEach((p) => {
    const src = p.sourceShape?.name
    const tgt = p.targetShape?.name
    if (!src || !tgt) return

    if (!convertibleTo[tgt]) convertibleTo[tgt] = []

    const already = convertibleTo[tgt].some(
        (e) => e.fromShape === src && e.pipelineId === p.id
    )
    if (!already) {
        convertibleTo[tgt].push({
          fromShape: src,
          pipelineId: p.id,
          pipelineTitle: p.title,
          pipelineFeed: p
        })
    }
  })

  const allShapes = Array.from(shapeSet).sort()

  const handlePipelineExport = (direct: DCAT_AP_FEED_INFO[], via: {pipelineFeed: PIPELINE_FEED_INFO, sourceFeed: DCAT_AP_FEED_INFO, fromShape: string, pipelineTitle: string}[]) => {
    const entries: PipelineEntry[] = [];

    for (const datasetEntry of direct) {
      entries.push({  
        name: normalizeString(`direct_${datasetEntry.title}`),
        pipelineImage: DIRECT_PIPELINE_IMAGE,
        source: datasetEntry.accessPoint,
        graphStore: OXIGRAPH_STORE_URL,
      })
    } 
    for (const pipelineEntry of via) {
      entries.push({  
        name: normalizeString(`conversion_from_${pipelineEntry.sourceFeed.title}_via_${pipelineEntry.pipelineFeed.title}`),
        pipelineImage: pipelineEntry.pipelineFeed.endpointURL.replace('https://', "").replace('http://', ""),
        source: pipelineEntry.sourceFeed.accessPoint,
        graphStore: OXIGRAPH_STORE_URL,
      })
    }

    const config = generateDockerComposeConfig(entries)
    const filename = "docker-compose.yml"
    
    // Create a Blob with the YAML text
    const blob = new Blob([config], { type: "text/yaml" });

    // Create a temporary <a> element to trigger the download
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();

    // Clean up
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }

  const generateDockerComposeConfig = (entries: {name: string, pipelineImage: string, source: string, graphStore: string}[]): string => {
    console.log('ENTRIES', entries)
    let config = `
version: "3.9"

services:

  # Graph store
  oxigraph:
    image: ghcr.io/oxigraph/oxigraph:latest
    container_name: oxigraph
    command: serve --location /data --bind 0.0.0.0:7878 --cors
    volumes:
      - ./oxigraph_data:/data
    ports:
      - "7878:7878"
  
  # Proxy to solve networking issue. There is probably a better solution?
  proxy_to_host:
    image: alpine/socat
    container_name: proxy_to_host
    command: tcp-listen:3000,fork,reuseaddr tcp-connect:host.docker.internal:3000
    extra_hosts:
      - "host.docker.internal:host-gateway"
`
  
    for (const entry of entries) {
      config += 
`
  # pipeline
  client_${entry.name}:
    image: ${entry.pipelineImage}
    environment:
      - DEBUG=*
      - URL=${entry.source}
      - STORE=${entry.graphStore}
    # Networking fix for local docker compose setup
    depends_on:
      - proxy_to_host
      - oxigraph
    extra_hosts:
      - "localhost:host-gateway"
`
    }
    console.log('Docker compose config\n', config)
    return config;
  }


  return (
    <div>
        <h2>Setup integration pipeline</h2>
        <div style={{ display: "grid", gap: "1rem" }}>
        {allShapes.map((shapeName) => {
            const direct = feedsByShape[shapeName] || []
            // const convertibleShapeNames = convertibleTo[shapeName] || []

            const convertibleEntries = convertibleTo[shapeName] || []

            const viaPipelines: Array<{ pipelineFeed: PIPELINE_FEED_INFO, sourceFeed: DCAT_AP_FEED_INFO; fromShape: string; pipelineTitle: string }> = []
            convertibleEntries.forEach((entry) => {
              const srcFeeds = feedsByShape[entry.fromShape] || []
              srcFeeds.forEach((feed) => {
                  if (!direct.find((d) => d.id === feed.id)) {
                  viaPipelines.push({
                      pipelineFeed: entry.pipelineFeed,
                      sourceFeed: feed,
                      fromShape: entry.fromShape,
                      pipelineTitle: entry.pipelineTitle || "Conversion pipeline",
                  })
                  }
              })
            })


            return (
            <div key={shapeName} style={{ border: "1px solid #ddd", borderRadius: 6, padding: "0.5rem 0.75rem" }}>
                <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1rem" }}>{shapeName}</h3>

                {/* direct datasets */}
                <div>
                <strong>Direct datasets</strong>
                {direct.length === 0 ? (
                    <div style={{ fontSize: "0.8rem", color: "#666" }}>None</div>
                ) : (
                    <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                    {direct.map((f) => (
                        <li key={f.id}>
                        {f.title || f.id}{" "}
                        {f.accessPoint ? <span style={{ color: "#555" }}>({f.accessPoint})</span> : null}
                        </li>
                    ))}
                    </ul>
                )}
                </div>

                {/* convertible datasets */}
                <div style={{ marginTop: "0.5rem" }}>
                <strong>Convertible to this shape</strong>
                {viaPipelines.length === 0 ? (
                    <div style={{ fontSize: "0.8rem", color: "#666" }}>None</div>
                ) : (
                    <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                    {viaPipelines.map(({ sourceFeed, fromShape, pipelineTitle }) => (
                        <li key={sourceFeed.id + "::" + fromShape}>
                        {sourceFeed.title || sourceFeed.id}{" "}
                        {sourceFeed.accessPoint ? <span style={{ color: "#555" }}>({sourceFeed.accessPoint})</span> : null}{" "}
                        <span style={{ fontSize: "0.7rem", color: "#999" }}>
                            via {fromShape}
                            {pipelineTitle ? ` • pipeline: ${pipelineTitle}` : ""}
                        </span>
                        </li>
                    ))}
                    </ul>
                )}
                </div>
                <button onClick={() => handlePipelineExport(direct, viaPipelines)}>Export pipeline</button>
            </div>
            )
        })}
        </div>
    </div>
  )
}

const normalizeString = (s: string) => {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/^[^a-z]+/, 'a')
}