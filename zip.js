// Stands in for the folder picker (off by default in Brave): collects files, then downloads a ZIP.
(() => {
  const files = new Map();
  const clean = n => (/^\.+$/.test(n) ? '_' : n);
  const dir = prefix => ({
    async getDirectoryHandle(name) { return dir(`${prefix}${clean(name)}/`); },
    async getFileHandle(name) {
      const path = prefix + clean(name);
      return { async createWritable() {
        let data;
        return {
          async write(blob) { data = new Uint8Array(await blob.arrayBuffer()); },
          async close() { files.set(path, data); },
        };
      } };
    },
  });

  window.showDirectoryPicker = async () => { files.clear(); return dir(''); };

  const table = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  const crc32 = d => {
    let c = 0xffffffff;
    for (const b of d) c = table[(c ^ b) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  // Little-endian record: list of [value, byteLength]
  const rec = fields => {
    const out = [];
    for (const [v, n] of fields) for (let i = 0; i < n; i++) out.push(Math.floor(v / 256 ** i) & 255);
    return new Uint8Array(out);
  };

  function makeZip() {
    const parts = [], central = [];
    let offset = 0;
    for (const [path, data] of files) {
      const name = new TextEncoder().encode(path);
      const common = [[20, 2], [0x0800, 2], [0, 2], [0, 2], [33, 2],
        [crc32(data), 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2]];
      const local = rec([[0x04034b50, 4], ...common]);
      central.push(rec([[0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]]), name);
      parts.push(local, name, data);
      offset += local.length + name.length + data.length;
    }
    if (files.size > 65535 || offset > 0xfffffff0) throw new Error('Export too large for a ZIP.');
    const size = central.reduce((s, p) => s + p.length, 0);
    const end = rec([[0x06054b50, 4], [0, 4], [files.size, 2], [files.size, 2], [size, 4], [offset, 4], [0, 2]]);
    return new Blob([...parts, ...central, end], { type: 'application/zip' });
  }

  let saved = false;
  new MutationObserver(() => {
    const done = document.getElementById('claude-simple-exporter')?.textContent.includes('Done —');
    if (!done) { saved = false; return; }
    if (saved) return;
    saved = true;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(makeZip());
    a.download = 'claude-project-export.zip';
    a.click();
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
})();
