import { useCallback, useEffect, useRef, useState } from 'react'

export function useData(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: '', loading: true, from: null })
  const latest = useRef(0)
  const reload = useCallback(() => {
    const call = ++latest.current
    // A slow earlier request must not overwrite a newer answer.
    const done = (next) => { if (call === latest.current) setState({ ...next, loading: false, from: reload }) }
    fn().then((data) => done({ data, error: '' })).catch((e) => done({ data: null, error: e.message }))
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { reload() }, [reload])
  // stale: old results are still on screen while new ones are on the way.
  return { data: state.data, error: state.error, loading: state.loading, stale: !state.loading && state.from !== reload, reload }
}
