/* Runs the Maia human-move networks off the main thread. */
importScripts('maia.js');
const nets = {};
function getNet(r) {
  if (!nets[r]) nets[r] = (async () => {
    let res = await fetch('maia/maia-' + r + '.bin').catch(() => null), buf;
    if (res && res.ok) buf = new Uint8Array(await res.arrayBuffer());
    else {   // hosts that cannot serve binary files get the same bytes as base64 text
      res = await fetch('maia/maia-' + r + '.b64.txt');
      if (!res.ok) throw new Error('could not load Maia ' + r + ' (' + res.status + ')');
      const t = atob((await res.text()).replace(/\s+/g, ''));
      buf = new Uint8Array(t.length);
      for (let i = 0; i < t.length; i++) buf[i] = t.charCodeAt(i);
    }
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
