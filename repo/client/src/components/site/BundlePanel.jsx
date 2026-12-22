import { bundleLayers } from './LayerStack'
import { MachineRange, PanelCell } from './PanelCell'
import { SceneFilm } from './SceneFilm'

/* Home: the five layers as one joined panel, all readable at once. The estate
   shows the real CommandCore range; the other layers are looping 3D scenes. */
const SCENE = { '02': 'data', '03': 'kogo', '04': 'apps', '05': 'agents' }

export function BundlePanel() {
  return (
    <ol className="hm-panel">
      {bundleLayers.map((l, i) => (
        <PanelCell key={l.n} turn={i < 2 ? i : i - 2} data-layer={l.n}>
          <div className="hm-cell__text">
            <h3>{l.name}</h3>
            <p className="hm-cell__role">{l.role}</p>
            <p>{l.short}</p>
          </div>
          {SCENE[l.n] ? <SceneFilm name={SCENE[l.n]} /> : <MachineRange />}
        </PanelCell>
      ))}
    </ol>
  )
}
