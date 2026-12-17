/* Runs the Maia human-move networks off the main thread. */
importScripts('maia.js');
const nets = {};
function getNet(r) {
  if (!nets[r]) nets[r] = (async () => {
    const res = await fetch('maia/maia-' + r + '.bin');
    if (!res.ok) throw new Error('could not load Maia ' + r + ' (' + res.status + ')');
    let buf = new Uint8Array(await res.arrayBuffer());
    if (buf[0] === 0x1f && buf[1] === 0x8b) {   // gzip, unless the server already unpacked it
      const out = new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip')));
      buf = new Uint8Array(await out.arrayBuffer());
    }
    return new Maia.Net(buf);
  })();
  return nets[r];
}
onmessage = async e => {
  const d = e.data;
  try {
    const net = await getNet(d.model);
    const r = Maia.predict(net, d.hist, d.moves, d.fromStart);
    postMessage({ id: d.id, probs: r.probs, wdl: r.wdl });
  } catch (err) {
    nets[d.model] = null;
    postMessage({ id: d.id, error: String((err && err.message) || err) });
  }
};
