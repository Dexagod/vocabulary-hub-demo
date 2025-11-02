import React, { useState, useEffect } from "react";
import type { AccessPoints } from "./App";
import { type DCAT_AP_FEED_INFO, loadDcatApFeeds, loadPipelineFeeds, type PIPELINE_FEED_INFO } from "./util/FeedProcessor";
import { DatasetSelector } from "./DatasetSelector";


export default function VocabularyHub(props: { accessPoints: AccessPoints }) {

  const [dcatApFeeds, setDcatApFeeds] = useState<DCAT_AP_FEED_INFO[]>([])
  const [pipelineFeeds, setPipelineFeeds] = useState<PIPELINE_FEED_INFO[]>([])
  
  useEffect(() => {
    
    const loadFeeds = async () => {
      if (!props.accessPoints) return;
      console.log('Loading feeds', props.accessPoints)
      
      const dcatApFeeds = await loadDcatApFeeds(props.accessPoints.dcatap)
      console.log("DCAT-AP Feeds", dcatApFeeds)
      setDcatApFeeds(dcatApFeeds || [])

      const pipelineFeeds = await loadPipelineFeeds(props.accessPoints.pipeline)
      console.log("Pipelie Feeds", pipelineFeeds)
      setPipelineFeeds(pipelineFeeds || [])

    }
    loadFeeds()



    return () => { };
  }, [props.accessPoints]);

  // ----- STATE (replace with your data fetching/store) -----
  // const [datasets, setDatasets] = useState([
  //   // TODO: replace with real data
  //   { id: "d1", name: "Public LDES – Vehicles", shape: "(any)" },
  //   { id: "d2", name: "Sensors Stream – AirQuality", shape: "(any)" },
  // ]);

  const [showLDESModal, setShowLDESModal] = useState(false);
  const [showPipelineModal, setShowPipelineModal] = useState(false);

  // ----- STUB HANDLERS (wire your logic) -----
  const onRegisterLDES = (e) => {
    e.preventDefault();
    // TODO: find the LDES name

    // TODO: find the LDES description

    // TODO: find the LDES shape

    // TODO: create registration object (RDF)

    // TODO: post the registration object to the followed DCAT-AP

    // TODO: refresh the local tables 

    setShowLDESModal(false);
  };

  const onRegisterAlignmentPipeline = (e) => {
    e.preventDefault();

    // TODO: find the pipeline name

    // TODO: find the pipeline description

    // TODO: find the pipeline source shape

    // TODO: find the pipeline target shape

    // TODO: create registration object (RDF)

    // TODO: post the registration object to the followed DCAT-AP

    // TODO: refresh the local tables 

    setShowPipelineModal(false);
  };

  // ----- UI -----
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      {/* Title Bar */}
      {/* <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setShowLDESModal(true)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-slate-50 active:scale-[0.99]"
            >
              Register LDES
            </button>
            <button
              onClick={() => setShowPipelineModal(true)}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow hover:bg-slate-800 active:scale-[0.99]"
            >
              Register alignment pipeline
            </button>
          </div>
        </div>
      </header> */}

      {/* Main Content */}
      <br />
      <br />
      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 gap-6">
          {/* Registered Datasets */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-lg font-medium">Registered Datasets</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto">
                <thead className="bg-slate-50 text-left">
                  <tr>
                    <Th>Dataset title</Th>
                    <Th>Dataset description</Th>
                    <Th>Shape</Th>
                    <Th className="w-24 text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {dcatApFeeds.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                        No datasets found in registered DCAT-AP Feed.
                      </td>
                    </tr>
                  ) : (
                    dcatApFeeds.map((d) => (
                      <tr key={d.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                        <Td><a href={d.accessPoint}>{d.title}</a></Td>
                        <Td>
                          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700">
                            {String(d.description)}
                          </span>
                        </Td>
                        <Td>
                          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700">
                            {String(d.shape?.name)}
                          </span>
                        </Td>
                        <Td className="text-right">
                          <button className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs hover:bg-slate-50">
                            Details
                          </button>
                        </Td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Registered Pipelines */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-lg font-medium">Registered pipelines</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto">
                <thead className="bg-slate-50 text-left">
                  <tr>
                    <Th>Pipeline</Th>
                    <Th>Pipeline description</Th>
                    <Th>Source shape</Th>
                    <Th>Target shape</Th>
                    {/* <Th className="w-24 text-right">Actions</Th> */}
                  </tr>
                </thead>
                <tbody>
                  {pipelineFeeds.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                        No pipelines registered yet.
                      </td>
                    </tr>
                  ) : (
                    pipelineFeeds.map((p) => (
                      <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                        <Td><a href={p.id}>{p.title}</a></Td>
                        <Td>
                          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700">
                            {String(p.endpointDescription)}
                          </span>
                        </Td>
                        <Td>
                          <Badge>{String(p.sourceShape?.name)}</Badge>
                        </Td>
                        <Td>
                          <Badge>{String(p.targetShape?.name)}</Badge>
                        </Td>
                        {/* <Td className="text-right">
                          <button className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs hover:bg-slate-50">
                            Details
                          </button>
                        </Td> */}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      {showLDESModal && (
        <Modal onClose={() => setShowLDESModal(false)} title="Register LDES">
          <form onSubmit={onRegisterLDES} className="space-y-4">
            <Field label="DCAT-AP Feed URL">
              <input
                type="url"
                required
                placeholder="https://example.org/catalog.jsonld"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-400"
              />
            </Field>
            <Field label="Optional: shape (URI or inline)">
              <textarea
                placeholder="https://example.org/shapes/shape.ttl or paste SHACL here"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-400"
                rows={4}
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowLDESModal(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Register
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showPipelineModal && (
        <Modal onClose={() => setShowPipelineModal(false)} title="Register alignment pipeline">
          <form onSubmit={onRegisterAlignmentPipeline} className="space-y-4">
            <Field label="Source dataset (LDES)">
              <select className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2">
                {pipelineFeeds.map((d) => (
                  <option key={d.id} value={d.id}>{d.title}</option>
                ))}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Source shape">
                <input
                  type="text"
                  placeholder="(any)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                />
              </Field>
              <Field label="Target shape">
                <input
                  type="text"
                  placeholder="(any)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
                />
              </Field>
            </div>
            <Field label="Pipeline image (optional)">
              <input
                type="text"
                placeholder="ghcr.io/you/pipeline:tag"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPipelineModal(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Register
              </button>
            </div>
          </form>
        </Modal>
      )}

      <DatasetSelector dcatFeeds={dcatApFeeds} pipelines={pipelineFeeds} />

      <footer className="mx-auto max-w-7xl px-4 py-8 text-center text-xs text-slate-500">
        
      </footer>
    </div>
  );
}

// ---------- Reusable bits ----------
function Th({ children, className = "" }) {
  return (
    <th className={"px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-600 " + className}>
      {children}
    </th>
  );
}

function Td({ children, className = "" }) {
  return <td className={"px-4 py-3 align-middle text-sm " + className}>{children}</td>;
}

function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700">
      {children}
    </span>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium text-slate-700">{label}</div>
      {children}
    </label>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs hover:bg-slate-50"
            aria-label="Close"
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
