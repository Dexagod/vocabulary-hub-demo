import { useEffect, useState } from "react"
import type { AccessPoints } from "./App"

export default function DcatApLoader(props: { accessPoints: AccessPoints, setAccessPoints: (ap: AccessPoints) => void }) {
  
  const [accessPoints, setAccessPoints] = useState(props.accessPoints)

  const updateDcatap = (ap: string) => {
    setAccessPoints( { dcatap: ap, pipeline: accessPoints.pipeline})
  }

  const updatePipeline = (pipeline: string) => {
    setAccessPoints( { dcatap: accessPoints.dcatap, pipeline: pipeline})
  }

  const handleLoad = () => {
    props.setAccessPoints(accessPoints)
  }

  return (
    <div>
        <h4>Loaded DCAT-AP Feed</h4>
        <p>Current value: <a href={props.accessPoints.dcatap}>{props.accessPoints.dcatap}</a></p>
        <div className="flex gap-2 items-center">
            <input
                style={{minWidth: "70%"}}
                type="text"
                value={accessPoints.dcatap}
                onChange={(e) => updateDcatap(e.target.value)}
                className="border rounded px-2 py-1 flex-1"
                placeholder="Enter DCAT-AP URL"
            />
        </div>
        <h4>Loaded Pipeline Feed</h4>
        <p>Current value: <a href={props.accessPoints.pipeline}>{props.accessPoints.pipeline}</a></p>
        <div className="flex gap-2 items-center">
            <input
                style={{minWidth: "70%"}}
                type="text"
                value={accessPoints.pipeline}
                onChange={(e) => updatePipeline(e.target.value)}
                className="border rounded px-2 py-1 flex-1"
                placeholder="Enter DCAT-AP URL"
            />
        </div>
        < br />
        <button
            type="button"
            onClick={handleLoad}
            className="bg-blue-600 text-white px-3 py-1 rounded"
        >
            Update Feeds
        </button>
    </div>

  )
}
