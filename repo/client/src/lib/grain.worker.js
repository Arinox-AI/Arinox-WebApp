import { buildShape } from './grainShapes'

self.onmessage = ({ data: { id, name, count, data } }) => {
  const grains = buildShape(name, count, data)
  self.postMessage({ id, grains }, [grains.buffer])
}
